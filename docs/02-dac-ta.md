# 02 · Đặc tả nghiệp vụ và kỹ thuật — HOLO Pharmacy

Tiền lưu **số nguyên đồng**. Thời gian lưu **mili-giây UTC**. Số lượng lưu **milli** theo đơn vị cơ
bản (ví dụ Viên): 1 hộp 100 viên = `100000`. **Hạn dùng / ngày SX / ngày kê đơn** là ngày lịch
`YYYY-MM-DD` theo múi giờ cửa hàng (không phải thời điểm).

Giữ mọi bất biến của khuôn POS: tồn chỉ đổi qua `postMovement` trong `ctx.db.tx()` + audit; API lỗi
`{code,message,details}`; 428 `APPROVAL_REQUIRED` ⇒ hỏi PIN rồi gửi lại với `X-Approval-Token`;
thanh toán có `Idempotency-Key`; migration chỉ thêm mới.

## 1. Mô hình dữ liệu lô (migration `0002_pharmacy_lots`)
| Bảng | Vai trò |
|---|---|
| `products` + cột | `track_lots`, `rx_required`, `controlled`, `active_ingredient`, `strength`, `dosage_form`, `registration_no`, `manufacturer`, `storage_note` |
| `lots` | Một lô của một biến thể: `lot_no`, `expiry_date`, `mfg_date`, `supplier_id`, `receipt_id`, `unit_cost_minor`, `status` (`active`/`quarantine`/`recalled`). UNIQUE (`store_id`,`variant_id`,`lot_no`) |
| `lot_balances` | Tồn của lô (`qty_milli`, CHECK ≥ 0) |
| `lot_movements` | Biến động lô, mỗi dòng trỏ về `stock_movements.id` |
| `lot_status_events` | Lịch sử đổi trạng thái lô + lý do + người |
| `sale_item_lots` | Dòng hóa đơn đã xuất từ lô nào, bao nhiêu, giá vốn |
| `prescriptions` | Đơn thuốc gắn đơn tạm (`draft_order_id` UNIQUE) rồi gắn hóa đơn (`sale_id`) |
| `lot_docs` / `lot_doc_items` | Phiếu trả NCC (`TN-`) / biên bản hủy (`HH-`), `idempotency_key` UNIQUE |
| `stock_count_lots` | Số đếm kiểm kê theo lô |
| cột thêm | `stock_receipts.supplier_invoice_no/doc_checked_by/doc_checked_at`; `stock_receipt_items.lot_no/expiry_date/mfg_date/lot_id`; `stock_adjustment_items.lot_id` |

Loại biến động kho thêm `supplier_return`, `disposal`.

**Bất biến lô:** với mặt hàng `track_lots`, Σ `lot_balances` của biến thể = `stock_balances`
(`reconcileLots` kiểm; test chạy sau mỗi ca kiểm thử).

## 2. Trạng thái hạn dùng
`expiryState(expiry, today, nearDays)`: còn `daysLeft = expiry − today`.
- `daysLeft < 0` → **expired** (dùng được **hết ngày** ghi trên hạn dùng).
- `0 ≤ daysLeft ≤ nearExpiryDays` → **near** (cài đặt, mặc định 90).
- còn lại → **ok**.

## 3. Xuất FEFO
`fefoPlan(lots, needMilli, today)` (hàm thuần, `packages/shared/src/lot.ts`): bỏ lô hết hạn, cách ly,
thu hồi, tồn 0; sắp theo hạn dùng tăng dần rồi theo thời điểm tạo; lấy dần đến đủ. Trả `picks`,
`shortMilli`, `sellableMilli`, `expiredMilli`, `blockedMilli`. Màn bán xem trước kết quả (cộng dồn
nhiều dòng cùng thuốc); khi thanh toán máy chủ tính lại trong giao dịch.

## 4. Quy tắc nghiệp vụ (BR)
| Mã | Quy tắc | Test |
|---|---|---|
| BR‑01 | Thuốc **theo lô** bắt buộc số lô + hạn dùng khi nhập; mọi biến động kho của thuốc theo lô phải chỉ rõ lô (`LOT_REQUIRED`), hàng không theo lô thì không được gắn lô. Không bật/tắt *theo lô* khi mặt hàng đã có giao dịch kho | `pharmacy.test.ts` |
| BR‑02 | Tồn từng lô không âm (409 `INSUFFICIENT_LOT_STOCK`); bỏ qua cài đặt *cho bán âm* với thuốc theo lô | BR‑03, BR‑14 |
| BR‑03 | **Chặn bán thuốc hết hạn**: lô hết hạn không được xuất; không đủ hàng còn hạn ⇒ 409 `INSUFFICIENT_VALID_STOCK` (chi tiết số lượng hết hạn / bị chặn) | ✓ |
| BR‑04 | **FEFO**: xuất lô hạn gần nhất còn hợp lệ trước, tự chia qua nhiều lô | ✓ |
| BR‑05 | **Cảnh báo cận hạn**: danh sách lô cận hạn / hết hạn, số lô cần chú ý ở Tổng quan, nhãn cận hạn ở màn bán, xuất Excel tồn theo lô | ✓ |
| BR‑06 | Không nhập lô đã hết hạn (`LOT_EXPIRED`); ngày SX không sau hạn dùng | ✓ |
| BR‑07 | **Kiểm tra chứng từ**: phiếu nhập có thuốc theo lô phải có NCC, số hóa đơn NCC và xác nhận *đã kiểm tra chứng từ* (lưu người + thời điểm) | ✓ |
| BR‑08 | Cùng số lô của một thuốc mà khác hạn dùng ⇒ từ chối (`LOT_EXPIRY_MISMATCH`); cùng lô cùng hạn ⇒ cộng dồn | ✓ |
| BR‑09 | **Thuốc kê đơn** cần đơn thuốc (mã đơn, người kê, người bệnh, ngày kê). Ngày kê không ở tương lai; quá `prescriptionValidDays` (mặc định 5) ⇒ `PRESCRIPTION_EXPIRED`. Đơn thuốc lưu kèm hóa đơn, in trên hóa đơn | ✓ |
| BR‑10 | **Thuốc kiểm soát đặc biệt** (luôn là thuốc kê đơn) chỉ bán khi người có quyền `pharmacy.controlled` (Chủ, Dược sĩ phụ trách) thao tác hoặc duyệt PIN; Quản lý **không** có quyền này | ✓ |
| BR‑11 | Lô **cách ly / thu hồi** không bán được; đổi trạng thái cần quyền `lots.manage` (hoặc PIN) + lý do; lô đã thu hồi không quay lại lưu hành | ✓ |
| BR‑12 | **Truy vết lô**: phiếu nhập / NCC, hóa đơn bán + khách / người bệnh, chứng từ trả / hủy, tồn còn lại | ✓ |
| BR‑13 | **Kiểm kê theo lô**: thuốc theo lô đếm từng lô, chênh lệch ghi vào đúng lô; phát hiện lô có biến động trong lúc đếm | ✓ |
| BR‑14 | **Hủy thuốc** bắt buộc biên bản: lý do, hình thức hủy, người chứng kiến (`DISPOSAL_MINUTES_REQUIRED`), quyền `inventory.dispose`. **Trả NCC** theo lô, cần NCC, quyền `inventory.supplier_return`; lô thu hồi vẫn trả / hủy được. Cả hai chống gửi trùng | ✓ |
| BR‑15 | **Đơn vị quy đổi** Hộp / Vỉ / Viên: bán theo đơn vị nào cũng quy về đơn vị cơ bản rồi xuất lô | ✓ (BR‑04) |
| BR‑16 | Phần mềm **không gợi ý, không tự thay thế thuốc, không tư vấn điều trị**; chỉ ghi nhận thuốc người bán chọn | thiết kế |
| BR‑17 | Hủy hóa đơn hoàn về **đúng lô** đã xuất (cộng lại vào lô; giá vốn chia theo tỷ lệ) | ✓ |
| BR‑18 | Chống gửi trùng: thanh toán cùng `Idempotency-Key` chỉ trừ lô một lần; chứng từ lô có khóa riêng | ✓ |
| BR‑19 | Lưu vết: mọi nhập, bán, hủy, đổi trạng thái lô, duyệt PIN ghi `audit_logs` (người, thời điểm, lý do) | khuôn + ✓ |
| BR‑20 | Ca làm việc và đối soát tiền cuối ca giữ từ khuôn POS | `acceptance.test.ts` |

## 5. Phân quyền (thêm so với khuôn)
| Quyền | Chủ | Dược sĩ phụ trách | Quản lý | NV bán thuốc |
|---|---|---|---|---|
| `lots.manage` (cách ly / thu hồi) | ✓ | ✓ | ✓ | PIN |
| `inventory.dispose` (biên bản hủy) | ✓ | ✓ | ✓ | PIN |
| `inventory.supplier_return` | ✓ | ✓ | ✓ | PIN |
| `pharmacy.controlled` (bán thuốc kiểm soát) | ✓ | ✓ | — | PIN của Chủ / DS |

Dược sĩ phụ trách = Quản lý + `pharmacy.controlled`; hạn mức giảm giá mặc định 10 %.

## 6. API thêm
- `PUT/DELETE /api/sales/drafts/:id/prescription`
- `GET /api/lots?q&variantId&status&expiry=expired|near|ok|attention&includeEmpty&format=xlsx`,
  `GET /api/lots/summary`, `GET /api/lots/:id`, `GET /api/lots/:id/trace`, `POST /api/lots/:id/status`
- `GET/POST /api/lot-docs`, `GET /api/lot-docs/:id`
- `POST /api/stock/receipts/:id/confirm` nhận `{docChecked}`; `PATCH` kiểm kê nhận `lots[]`;
  phiếu điều chỉnh nhận `lotId` từng dòng.

## 7. Cài đặt thêm
`nearExpiryDays` (mặc định 90), `prescriptionValidDays` (mặc định 5) — màn Cài đặt › *Thuốc: hạn dùng
& đơn thuốc*.

## 8. Khuôn cho ngành khác
Lõi lô dùng lại nguyên: `lot.ts` (thuần), `stock.ts` (`postMovement` + `lotId`), `lots.ts`
(danh sách / trạng thái / truy vết / chứng từ). Phần riêng của nhà thuốc nằm ở cờ `rx_required`,
`controlled`, bảng `prescriptions` và quyền `pharmacy.controlled` — ngành khác bỏ hoặc thay.
