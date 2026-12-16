# 01 · Mô tả sản phẩm — HOLO Pharmacy

HOLO Pharmacy là phần mềm quản lý **nhà thuốc / quầy thuốc** thuộc bộ HOLO. Dựng từ khuôn HOLO POS
(`D:/ai_code/pos_local`), giữ nguyên bán hàng, mã vạch, đơn vị quy đổi, tồn kho, đổi trả, ca, công nợ,
sao lưu; bổ sung **lõi LÔ + HẠN DÙNG** dùng làm khuôn cho các ngành bán lẻ có lô (HOLO Optical,
HOLO Agriculture…).

Chạy theo hai cách như khuôn: cài trên một máy Windows (exe, không cần Internet) hoặc máy chủ VPS
(Docker + HTTPS, vào bằng trình duyệt).

## 1. Đối tượng
- Nhà thuốc, quầy thuốc bán lẻ 1 điểm bán (đa chi nhánh: GĐ sau).
- Người dùng: **Chủ nhà thuốc**, **Dược sĩ phụ trách** (duyệt thuốc kiểm soát), **Quản lý**,
  **Nhân viên bán thuốc**.

## 2. Lõi nghiệp vụ
| Lõi | Nội dung |
|---|---|
| Danh mục thuốc | Tên, hoạt chất, hàm lượng, dạng bào chế, số đăng ký, hãng SX, bảo quản; cờ *theo lô*, *kê đơn*, *kiểm soát đặc biệt*; đơn vị quy đổi Hộp/Vỉ/Viên, mã vạch từng đơn vị |
| Nhập kho theo lô | Mỗi dòng nhập ghi số lô, hạn dùng, ngày SX; bắt buộc NCC + số hóa đơn NCC + xác nhận đã kiểm tra chứng từ; không nhập lô hết hạn |
| Bán thuốc | Quét mã / tìm theo tên, hoạt chất, SĐK; máy tự xuất **FEFO** (hạn gần trước, còn hạn, không cách ly); **chặn bán hết hạn**; thuốc kê đơn phải nhập **đơn thuốc** còn hiệu lực; thuốc kiểm soát cần **dược sĩ phụ trách** duyệt PIN; hóa đơn in số lô/hạn |
| Hạn dùng | Danh sách lô cận hạn (mặc định 90 ngày, cài đặt được), hết hạn, cảnh báo ở Tổng quan; xuất Excel tồn theo lô |
| Cách ly & thu hồi | Đổi trạng thái lô *lưu hành / cách ly / thu hồi* có lý do, lưu vết; lô thu hồi không quay lại lưu hành |
| Truy vết lô | Lô nhập từ phiếu nào, NCC nào; bán ở hóa đơn nào, cho khách / người bệnh nào; trả / hủy ở chứng từ nào; còn bao nhiêu |
| Trả NCC & hủy thuốc | Phiếu trả NCC (TN-), **biên bản hủy thuốc** (HH-) bắt buộc hình thức hủy + người chứng kiến, in A4 |
| Kiểm kê | Đếm theo **từng lô**; chênh lệch ghi vào đúng lô |
| Giữ từ khuôn | Ca & đối soát tiền cuối ca, công nợ khách, đổi trả / hủy đơn (hoàn về đúng lô), báo cáo doanh thu – lãi gộp, xuất Excel, sao lưu, phân quyền + duyệt PIN, nhật ký thao tác, Tiếng Việt / English |

## 3. Quy trình chính
1. **Nhập**: tạo phiếu nhập → chọn NCC, nhập số HĐ NCC → từng dòng: thuốc, đơn vị, SL, giá, số lô,
   hạn dùng → đánh dấu *đã kiểm tra chứng từ* → xác nhận ⇒ tạo / cộng lô, tồn tăng.
2. **Bán**: quét thuốc → màn bán hiển thị lô sẽ xuất (FEFO) và nhãn *Kê đơn / Kiểm soát / Cận hạn* →
   nếu có thuốc kê đơn: nhập đơn thuốc (mã đơn, bác sĩ, cơ sở khám, người bệnh, ngày kê) → thanh toán ⇒
   trừ đúng lô, hóa đơn ghi lô/hạn và đơn thuốc.
3. **Theo dõi hạn**: Tổng quan cảnh báo số lô cận hạn / hết hạn → màn *Lô & hạn dùng* lọc → trả NCC
   hoặc lập biên bản hủy.
4. **Thu hồi**: nhận thông báo thu hồi → tìm lô → đổi trạng thái *thu hồi* (chặn bán ngay) → *Truy vết*
   xem đã bán cho ai → liên hệ người mua → trả NCC / hủy.

## 4. Không làm (cố ý)
- **Không tư vấn điều trị, không gợi ý hay tự thay thế thuốc** (BR‑16). Phần mềm chỉ ghi nhận việc bán
  do người hành nghề quyết định.
- Không kết nối hệ thống liên thông dược quốc gia / đơn thuốc điện tử / hóa đơn điện tử ở bản 0.1 —
  **pháp lý và kết nối chuyên ngành cần xác minh trước khi triển khai** (xem `03-ke-hoach.md`).

## 5. Phạm vi theo giai đoạn
- **GĐ0** dựng khung từ khuôn POS, đổi tên kỹ thuật, vai trò Dược sĩ phụ trách.
- **GĐ1 → 0.1** lõi lô / hạn dùng đầy đủ (mục 2), test theo mã BR, dữ liệu mẫu nhà thuốc.
- **GĐ2+** xem `03-ke-hoach.md`.
