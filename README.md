# HOLO Pharmacy

Phần mềm quản lý nhà thuốc / quầy thuốc: bán thuốc theo **lô và hạn dùng**, đơn thuốc, kho, công nợ. Dùng theo một trong hai cách:

- **Cài trên một máy Windows** tại quầy: không cần Internet, dữ liệu nằm trên máy của bạn.
- **Cài lên máy chủ (VPS)**: chủ và nhân viên vào bằng trình duyệt từ bất cứ đâu.

 Phần mềm tự do, giấy phép **GPL-3.0-or-later**, dùng miễn phí, phi thương mại. **Không tư vấn điều trị, không tự thay thế thuốc**; yêu cầu pháp lý ngành dược và kết nối chuyên ngành cần cơ sở tự xác minh.

## Tính năng chính

- Danh mục thuốc: hoạt chất, hàm lượng, dạng bào chế, số đăng ký, hãng; đơn vị quy đổi Hộp/Vỉ/Viên, mã vạch từng đơn vị.
- Nhập kho theo **số lô + hạn dùng**, bắt buộc NCC, số hóa đơn NCC và xác nhận kiểm tra chứng từ; không nhập lô hết hạn.
- Bán thuốc xuất **FEFO** (hạn gần trước), **chặn bán thuốc hết hạn**, cảnh báo cận hạn; thuốc kê đơn cần **đơn thuốc**; thuốc kiểm soát cần **dược sĩ phụ trách** duyệt PIN; hóa đơn in số lô, hạn dùng.
- Lô & hạn dùng: lọc cận hạn / hết hạn, **cách ly / thu hồi**, **truy vết lô** (nhập từ đâu, bán cho ai), xuất Excel tồn theo lô.
- Trả nhà cung cấp, **biên bản hủy thuốc** (hình thức hủy, người chứng kiến), kiểm kê theo lô.
- Giữ từ khuôn HOLO POS: nhiều đơn tạm, quét mã vạch, phím tắt; tiền mặt / chuyển khoản VietQR / thẻ / ghi nợ; ca làm việc + đối chiếu tiền cuối ca; phân quyền Chủ / Dược sĩ phụ trách / Quản lý / Nhân viên bán thuốc, duyệt PIN; công nợ khách; báo cáo doanh thu, lãi gộp; in hóa đơn nhiệt, tem mã vạch; sao lưu tự động; Tiếng Việt / English.

## Cài đặt (người dùng)

Tải tại [trang Releases](https://github.com/sondv18/holo_pharmacy/releases): `PharmacyHoloAI-<phiên bản>-Setup.exe` (cài cho người dùng hiện tại, không cần quyền Administrator) hoặc bản `portable.zip` (giải nén và chạy `PharmacyHoloAI.exe`). Yêu cầu Windows 10/11 64-bit có Microsoft Edge. Xem [hướng dẫn nhanh](docs/user-guide/HUONG-DAN-NHANH.txt).

## Cài lên máy chủ (VPS)

Một lệnh trên VPS Ubuntu/Debian (Docker + HTTPS tự động):

```bash
curl -fsSL https://raw.githubusercontent.com/sondv18/holo_pharmacy/main/deploy/install.sh -o install.sh
sudo bash install.sh
```

Chi tiết: [Cài HOLO Pharmacy lên máy chủ](docs/user-guide/cai-dat-may-chu-vps.md). Image: `ghcr.io/sondv18/holo_pharmacy`.

## Phát triển

Mã nguồn: https://github.com/sondv18/holo_pharmacy


Yêu cầu: Node.js ≥ 26 (dùng `node:sqlite`), pnpm 10, Windows để build launcher.

```powershell
pnpm install
pnpm test            # kiểm thử (vitest) - gồm nghiệm thu T01–T24 và test nhà thuốc theo mã BR
pnpm typecheck
pnpm build           # build web (Vite) + bundle server (esbuild)
pnpm package         # đóng gói release/ (launcher C#, runtime Node, portable zip, Setup.exe nếu có NSIS)
```

Chạy thử khi phát triển: `pnpm --filter @pharmacy/server dev` (cổng 48030, dữ liệu theo `PH_DATA_DIR`) và `pnpm --filter @pharmacy/web dev` (Vite proxy `/api`).

Cấu trúc:

| Thư mục | Nội dung |
|---|---|
| `apps/server` | Fastify + node:sqlite, nghiệp vụ trong `src/application`, HTTP trong `src/http` |
| `apps/web` | React + Vite + Tailwind, màn POS tại `src/pages/pos` |
| `packages/shared` | Tiền tệ số nguyên, VietQR, mã vạch, phân quyền, schema zod dùng chung |
| `launcher` | Launcher C# .NET Framework 4.8 (khay hệ thống, chạy server ẩn, mở Edge `--app`) |
| `installer` | Script NSIS |
| `docs` | Mô tả, đặc tả (mã BR), kế hoạch, ADR, hướng dẫn |

## Giấy phép

Copyright © HOLO Pharmacy contributors. Phát hành theo [GNU GPL v3 hoặc mới hơn](LICENSE). Phần mềm cung cấp "nguyên trạng", không bảo hành. Các thành phần bên thứ ba giữ giấy phép riêng (xem `THIRD_PARTY_LICENSES.txt` trong bản phát hành).

## Miễn trừ trách nhiệm, điều khoản bổ sung, bảo mật

HOLO Pharmacy được cung cấp **nguyên trạng, không có bảo hành**. Tác giả chỉ chịu trách nhiệm về bản phát hành chính thức tại kho mã này; **bản do người khác sửa đổi, đóng gói lại hoặc tải từ nguồn khác thuộc trách nhiệm của người sửa đổi, phân phối**, kể cả lỗi bảo mật do họ gây ra.

- [MIEN-TRU-TRACH-NHIEM.md](MIEN-TRU-TRACH-NHIEM.md): miễn trừ trách nhiệm (tiếng Việt, có tóm tắt tiếng Anh).
- [DIEU-KHOAN-BO-SUNG.md](DIEU-KHOAN-BO-SUNG.md): điều khoản bổ sung theo Điều 7 GPL-3 (bản sửa đổi phải ghi rõ, không dùng tên và thương hiệu HOLO, bồi hoàn).
- [SECURITY.md](SECURITY.md): cơ chế bảo mật và cách báo lỗ hổng (báo riêng, không mở issue công khai).

The additional terms under GPLv3 section 7 in `DIEU-KHOAN-BO-SUNG.md` apply to this program and all modified versions.
