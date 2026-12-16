# 03 · Kế hoạch xây dựng — HOLO Pharmacy

Nguyên tắc:
- **Dựng từ khuôn HOLO POS** (`D:/ai_code/pos_local`, chỉ đọc), giữ đăng nhập, phân quyền + PIN,
  i18n, giao diện, launcher Windows, bộ cài, Docker, CI, bán hàng, mã vạch, tồn kho, đổi trả; thêm lõi
  lô + hạn dùng. Khuôn gốc: `D:/ai_code/content_holoai/docs/KHUON-DU-AN.md`.
- **Mỗi giai đoạn kết thúc bằng một bản dùng được.** Test đặt tên theo mã BR trong `02-dac-ta.md`.
- Giấy phép & miễn trừ bắt buộc: `MIEN-TRU-TRACH-NHIEM.md`, `DIEU-KHOAN-BO-SUNG.md`, `SECURITY.md`,
  ô đồng ý ở màn Thiết lập lần đầu.

## Tên

| | Giá trị |
|---|---|
| Tên hiển thị | HOLO Pharmacy |
| Tên kỹ thuật (exe, thư mục dữ liệu, registry, mutex) | `PharmacyHoloAI` |
| Repo dự kiến | `sondv18/holo_pharmacy` (thư mục máy `D:/ai_code/holo_pharmacy`) — **chưa tạo** |
| Thư mục dữ liệu Windows | `%LOCALAPPDATA%\PharmacyHoloAI\data`, file `pharmacy.db` |
| Tiền tố biến môi trường | `PH_` (`PH_DATA_DIR`, `PH_WEB_DIR`, `PH_PORT`, `PH_MODE`, `PH_ALLOW_LAN`, `PH_PUBLIC_HOSTS`, `PH_SETUP_TOKEN`) |
| Khóa localStorage | `ph.` (`ph.lang`, `ph.theme`, `ph.accent`, `ph.menu`, `ph.nav`) |
| Gói | `@pharmacy/shared`, `@pharmacy/web`, `@pharmacy/server` |
| Cổng mặc định | 48030 |
| Ảnh Docker | `ghcr.io/sondv18/holo_pharmacy` |

> Đã phát hành thì **không đổi tên kỹ thuật**.

## Giai đoạn 0 — Dựng khung ✅
- Sao chép pos_local (bỏ node_modules, release, .git, dữ liệu) → đổi tên theo bảng trên.
- Vai trò Chủ / **Dược sĩ phụ trách** / Quản lý / Nhân viên bán thuốc; đơn vị mặc định Viên, Vỉ, Hộp,
  Chai, Lọ, Tuýp, Ống, Gói…
- **Xong khi:** typecheck, lint, test, build qua.

## Giai đoạn 1 — Lõi lô + hạn dùng → bản 0.1 ✅ (chưa đóng gói / phát hành)
| Màn hình | Ghi chú |
|---|---|
| Thuốc & hàng hóa | hoạt chất, hàm lượng, dạng bào chế, SĐK, hãng, bảo quản; cờ lô / kê đơn / kiểm soát; tồn bán được + hạn gần nhất |
| Nhập hàng | số HĐ NCC, số lô + hạn dùng từng dòng, xác nhận kiểm tra chứng từ |
| Bán hàng | lô FEFO xem trước, nhãn kê đơn / kiểm soát / cận hạn, hộp thoại đơn thuốc, chặn hết hạn |
| Lô & hạn dùng | lọc cận hạn / hết hạn / cách ly / thu hồi, đổi trạng thái, truy vết, xuất Excel |
| Trả NCC & hủy thuốc | chứng từ theo lô, biên bản hủy in A4 |
| Kiểm kê | đếm theo lô |
| Điều chỉnh kho | chọn lô từng dòng |
| Thẻ kho / Hóa đơn in | cột lô; hóa đơn in lô, hạn, đơn thuốc |
| Tổng quan | cảnh báo lô cận hạn / hết hạn |
| Cài đặt | số ngày cận hạn, hiệu lực đơn thuốc |

Dữ liệu mẫu: 7 mặt hàng (Paracetamol 3 đơn vị 2 lô, Amoxicillin kê đơn, Vitamin C có lô cận hạn,
Diazepam kiểm soát, khẩu trang không theo lô…), 1 NCC, phiếu nhập mẫu đã kiểm chứng từ.

## Giai đoạn 2 — Hoàn thiện nhà thuốc (đề xuất)
- Nhập Excel thuốc kèm lô / hạn; nhập phiếu nhập từ Excel.
- Công nợ nhà cung cấp, thanh toán NCC.
- Trả hàng từng phần cho khách (hiện chỉ hủy cả hóa đơn) và hoàn về lô.
- Sổ theo dõi thuốc kiểm soát đặc biệt, báo cáo xuất – nhập – tồn theo lô theo kỳ.
- In nhãn hướng dẫn sử dụng do dược sĩ nhập (không tự sinh nội dung điều trị).
- Đa chi nhánh, chuyển kho theo lô.

## Giai đoạn 3 — Kết nối chuyên ngành (**cần xác minh pháp lý trước**)
- Liên thông cơ sở dữ liệu dược quốc gia, đơn thuốc điện tử, hóa đơn điện tử.
- Rà soát GPP, quy định lưu giữ hồ sơ, bảo vệ dữ liệu cá nhân về sức khỏe.
