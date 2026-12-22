// SPDX-License-Identifier: GPL-3.0-or-later
// Bản dịch tiếng Anh của module Hướng dẫn. Khóa = câu tiếng Việt gốc (như packages/shared/src/i18n/en).
// Để riêng trong module để chép sang app HOLO khác chỉ cần chép cả thư mục onboarding/
const en: Record<string, string> = {
  // Giao diện chung
  'Hướng dẫn': 'Guide',
  'Hướng dẫn màn này': 'Guide for this screen',
  'Có gì mới': "What's new",
  'Tiếp': 'Next',
  'Trước': 'Back',
  'Xong': 'Done',
  'Đóng': 'Close',
  'Bước {current}/{total}': 'Step {current}/{total}',
  'Xem': 'Start',
  'Xem lại': 'Replay',
  'Đã xem': 'Viewed',
  'Có cập nhật': 'Updated',
  'Mới': 'New',
  'Tất cả hướng dẫn': 'All guides',
  'Hướng dẫn từng bước': 'Step-by-step guides',
  'Bấm "Xem" để được chỉ từng bước ngay trên màn hình. Chỉ liệt kê các màn tài khoản của bạn được dùng.':
    'Click "Start" for an on-screen walkthrough. Only screens your account can use are listed.',
  'Hiện lại hướng dẫn cho người mới': 'Show beginner guides again',
  'Đã bật lại hướng dẫn cho người mới.': 'Beginner guides are back on.',
  'Bật hướng dẫn và mẹo trên màn hình': 'Show on-screen guides and tips',
  'Tắt thì không tự hiện hướng dẫn, ẩn nút ❓ và danh sách việc cần làm. Lưu riêng trên máy này cho tài khoản của bạn.':
    'When off, guides no longer start on their own and the ❓ button and to-do list are hidden. Saved on this device for your account.',
  'Hướng dẫn đang tắt. Bật lại để dùng nút ❓ và danh sách việc cần làm.': 'Guides are turned off. Turn them on to use the ❓ button and the to-do list.',
  'Hướng dẫn đã bị tắt khi đóng gói phần mềm.': 'Guides were disabled when this build was made.',
  'Hướng dẫn nhanh (văn bản)': 'Quick guide (text)',
  'Bản hướng dẫn dạng chữ hiện có bằng tiếng Việt.': 'The text guide is currently available in Vietnamese only.',
  'Không mở được hướng dẫn trên màn này.': 'Could not open the guide on this screen.',
  'Màn này chưa có hướng dẫn từng bước. Xem tất cả hướng dẫn?': 'This screen has no walkthrough yet. See all guides?',
  // Checklist
  'Việc cần làm để bắt đầu': 'Getting started',
  'Bấm một việc để được hướng dẫn từng bước.': 'Click a task for a step-by-step walkthrough.',
  '{done}/{total} việc': '{done}/{total} tasks',
  'Thu gọn': 'Collapse',
  'Mở rộng': 'Expand',
  'Ẩn': 'Hide',
  'Hiện danh sách việc cần làm': 'Show the to-do list',
  'Đã ẩn danh sách việc cần làm. Mở lại ở trang Hướng dẫn.': 'To-do list hidden. Reopen it from the Guide page.',
  'Tuyệt vời! Bạn đã hoàn thành các bước bắt đầu.': 'Great! You have finished getting started.',
  'Điền thông tin nhà thuốc': 'Fill in pharmacy details',
  'Thêm thuốc đầu tiên': 'Add your first medicine',
  'Kiểm tra lô cận hạn': 'Check near-expiry lots',
  'Bán đơn thuốc đầu tiên': 'Make your first sale',
  'Xem báo cáo': 'View reports',
  // Tour: Chào mừng
  'Chào mừng đến HOLO Pharmacy': 'Welcome to HOLO Pharmacy',
  'Làm quen menu, màn bán thuốc và danh sách việc cần làm.': 'Get to know the menu, the sales screen and the to-do list.',
  'Hướng dẫn sẽ đi lần lượt qua các màn chính của nhà thuốc. Bấm "Tiếp" để xem, "Bỏ qua" để dừng; mở lại và tiếp tục bất cứ lúc nào ở mục Hướng dẫn.':
    'This guide walks through the main screens of your pharmacy. Click "Next" to continue or "Skip" to stop; reopen and continue any time from Guide.',
  'Menu chính': 'Main menu',
  'Các màn được chia theo nhóm: Bán hàng, Thuốc & kho, Quản trị. Bạn chỉ thấy các màn mà tài khoản được phép dùng.':
    'Screens are grouped into Sales, Medicines & stock and Administration. You only see the screens your account may use.',
  'Màn bán thuốc (F1)': 'Sales screen (F1)',
  'Bấm đây hoặc phím F1 ở bất kỳ đâu để vào màn bán thuốc.': 'Click here or press F1 anywhere to open the sales screen.',
  'Danh sách 6 việc tự đánh dấu khi bạn làm xong (tính từ dữ liệu nhà thuốc). Bấm một việc để được hướng dẫn từng bước.':
    'Six tasks that tick themselves off when done (based on your pharmacy data). Click a task for a step-by-step walkthrough.',
  'Cần trợ giúp?': 'Need help?',
  'Nút ❓ ở góc màn hình mở hướng dẫn từ màn đang xem đến hết, hoặc chỉ màn đó. Trang Hướng dẫn trong menu cho xem lại toàn bộ hoặc tiếp tục từ chỗ dừng.':
    'The ❓ button in the corner runs the guide from the current screen to the end, or this screen only. The Guide page in the menu replays everything or continues where you left off.',
  // Tour: Cài đặt nhà thuốc
  'Cài đặt nhà thuốc': 'Pharmacy settings',
  'Thông tin in trên hóa đơn, số ngày cận hạn, thời hạn đơn thuốc.': 'Receipt details, near-expiry days and prescription validity.',
  'Thông tin nhà thuốc': 'Pharmacy details',
  'Điền số điện thoại, địa chỉ, mã số thuế và lời chào cuối hóa đơn. Các thông tin này được in trên hóa đơn.':
    'Fill in the phone number, address, tax code and receipt footer. They are printed on receipts.',
  'Hạn dùng và đơn thuốc': 'Expiry and prescriptions',
  'Đặt số ngày báo cận hạn (mặc định 90 ngày) và số ngày đơn thuốc còn giá trị. Kiểm tra quy định hiện hành trước khi đặt.':
    'Set how many days before expiry a lot counts as near expiry (90 by default) and how long a prescription stays valid. Check current regulations first.',
  'Lưu cài đặt': 'Save settings',
  'Bấm "Lưu cài đặt" sau khi sửa. Việc này trong danh sách tự đánh dấu xong khi đã có số điện thoại hoặc địa chỉ.':
    'Click "Save settings" after editing. This task ticks itself off once a phone number or address is set.',
  // Tour: Danh mục thuốc
  'Danh mục thuốc': 'Medicine catalog',
  'Thêm thuốc, hoạt chất, đơn vị Hộp / Vỉ / Viên, thuốc kê đơn, nhập từ Excel.':
    'Add medicines, active ingredients, Box / Strip / Tablet units, prescription drugs, Excel import.',
  'Thuốc, danh mục, đơn vị': 'Medicines, categories, units',
  'Ba thẻ để quản lý danh sách thuốc và hàng hóa, nhóm hàng (danh mục) và đơn vị tính (Hộp, Vỉ, Viên, Chai...).':
    'Three tabs for medicines and goods, categories and units (Box, Strip, Tablet, Bottle...).',
  'Tìm và lọc': 'Search and filter',
  'Gõ tên thuốc, hoạt chất, mã hàng hoặc quét mã vạch; lọc theo danh mục, đang bán hoặc ngừng bán.':
    'Type a medicine name, active ingredient or code, or scan a barcode; filter by category, active or inactive.',
  'Nhập nhiều thuốc từ Excel': 'Import medicines from Excel',
  'Tải file mẫu, điền danh sách thuốc, xem trước rồi nhập một lần.': 'Download the template, fill in your medicines, preview and import in one go.',
  'Thêm thuốc': 'Add a medicine',
  'Bấm "Thêm sản phẩm" để mở form. Hướng dẫn sẽ tự đi tiếp khi form hiện ra.': 'Click "Add product" to open the form. The guide continues when the form appears.',
  'Thông tin thuốc': 'Medicine details',
  'Nhập tên, hoạt chất, hàm lượng, số đăng ký, đơn vị cơ bản và giá bán. Thêm đơn vị quy đổi (Hộp = 10 Vỉ, Vỉ = 10 Viên), đánh dấu thuốc kê đơn hoặc kiểm soát đặc biệt. Bấm Lưu khi xong.':
    'Enter the name, active ingredient, strength, registration number, base unit and price. Add unit conversions (Box = 10 Strips, Strip = 10 Tablets) and mark prescription or specially controlled drugs. Click Save when done.',
  // Tour: Nhập thuốc theo lô
  'Nhập thuốc theo lô': 'Receive medicines by lot',
  'Nhập hàng & kho': 'Receiving & stock',
  'Phiếu nhập ghi số lô, hạn dùng, hóa đơn nhà cung cấp; xem tồn kho.': 'Receipts with lot numbers, expiry dates and supplier invoices; stock on hand.',
  'Tạo phiếu nhập': 'Create a receipt',
  'Mỗi lần nhập thuốc từ nhà cung cấp tạo một phiếu: chọn thuốc, số lượng, giá nhập, số lô và hạn dùng của từng dòng; ghi số hóa đơn nhà cung cấp. Lô đã hết hạn không nhập được.':
    'Create one receipt per delivery: pick medicines, quantity, cost, lot number and expiry date for each line, and enter the supplier invoice number. Expired lots cannot be received.',
  'Xác nhận nhập kho': 'Confirm receipt',
  'Đối chiếu hóa đơn, chứng từ nhà cung cấp với thuốc thực nhận, đánh dấu đã đối chiếu rồi bấm "Xác nhận nhập kho". Phiếu đã nhập kho không sửa được, chỉ hủy (tồn kho được trả lại).':
    'Check the supplier invoice and documents against the medicines received, tick the check box, then click "Confirm receipt". Confirmed receipts cannot be edited, only cancelled (stock is returned).',
  'Tồn kho': 'Stock',
  'Số mặt hàng, giá trị tồn theo giá vốn và số hàng đã hết.': 'Number of items, stock value at cost and items out of stock.',
  'Thuốc sắp hết': 'Running low',
  'Đánh dấu "Chỉ hàng hết / âm" để biết cần nhập gì. Bấm vào một dòng để xem thẻ kho (lịch sử nhập, xuất).':
    'Tick "Only out of stock / negative" to see what to reorder. Click a row for its stock card (receipts and issues).',
  // Tour: Lô & hạn dùng
  'Lô và hạn dùng': 'Lots and expiry',
  'Lô & hạn dùng': 'Lots & expiry',
  'Lô hết hạn, cận hạn, cách ly / thu hồi; truy vết lô đã bán cho ai.': 'Expired, near-expiry, quarantined / recalled lots; trace who bought a lot.',
  'Lô cần xử lý': 'Lots needing action',
  'Số lô hết hạn còn tồn (không bán được, cần trả nhà cung cấp hoặc hủy), lô cận hạn và lô đang cách ly / thu hồi.':
    'Expired lots still in stock (cannot be sold, return to supplier or dispose), near-expiry lots and quarantined / recalled lots.',
  'Lọc lô': 'Filter lots',
  'Xem lô cần chú ý, cận hạn, hết hạn hoặc tất cả lô còn tồn; tìm theo tên thuốc, hoạt chất hoặc số lô.':
    'Show lots needing attention, near expiry, expired or all lots in stock; search by medicine, active ingredient or lot number.',
  'Chi tiết và truy vết lô': 'Lot details and tracing',
  'Bấm vào một lô để xem lô nhập từ phiếu nào, đã bán ở hóa đơn nào; cách ly, thu hồi, trả nhà cung cấp hoặc lập biên bản hủy ngay trên lô (cần quyền tương ứng).':
    'Click a lot to see which receipt it came from and which sales it went to; quarantine, recall, return to supplier or record a disposal right there (with the matching permission).',
  'Xuất Excel tồn theo lô': 'Export stock by lot',
  'Tải danh sách lô đang lọc về máy để lưu trữ hoặc gửi kiểm tra.': 'Download the filtered lot list to keep or send for inspection.',
  // Tour: Bán thuốc
  'Bán thuốc': 'Selling',
  'Tìm thuốc, xuất lô hạn gần trước, đơn thuốc, thanh toán và in lại.': 'Find medicines, earliest-expiry lots first, prescriptions, payment and reprint.',
  'Mở ca trước khi bán': 'Open a shift before selling',
  'Nhập tiền mặt đang có trong két rồi bấm "Mở ca". Hướng dẫn sẽ tự đi tiếp khi ca đã mở.': 'Enter the cash in the drawer and click "Open shift". The guide continues once the shift is open.',
  'Tìm thuốc (F3)': 'Find medicines (F3)',
  'Quét mã vạch hoặc gõ tên thuốc, hoạt chất, mã hàng rồi Enter để thêm vào đơn. Phím F3 đưa con trỏ về ô này.':
    'Scan a barcode or type a medicine name, active ingredient or code and press Enter to add it. F3 jumps back to this box.',
  'Nhiều đơn cùng lúc (F2)': 'Several orders at once (F2)',
  'Mỗi tab là một đơn đang bán dở. F2 tạo đơn mới, Ctrl+Tab chuyển đơn: khách chưa trả xong vẫn phục vụ được khách khác.':
    'Each tab is an order in progress. F2 starts a new one and Ctrl+Tab switches: serve the next customer while another is still paying.',
  'Đơn hàng theo lô': 'Order lines by lot',
  'Mỗi dòng ghi rõ số lô, hạn dùng sẽ xuất: máy tự lấy lô hạn gần trước và chặn lô đã hết hạn, đang cách ly hoặc thu hồi. Sửa số lượng bằng +/-, bấm vào đơn giá để giảm giá dòng.':
    'Each line shows the lot and expiry date to be issued: the earliest-expiry lot is picked first, and expired, quarantined or recalled lots are blocked. Change quantities with +/-, click the price to discount a line.',
  'Chọn khách (F4)': 'Choose a customer (F4)',
  'Gắn khách để theo dõi lịch sử mua hoặc ghi nợ. Không chọn = khách lẻ.': 'Attach a customer to keep purchase history or sell on credit. None = walk-in customer.',
  'Đơn thuốc': 'Prescription',
  'Đơn có thuốc kê đơn phải nhập đơn thuốc (bác sĩ, người bệnh, ngày kê) trước khi thanh toán; đơn quá hạn bị chặn. Thuốc kiểm soát đặc biệt cần dược sĩ phụ trách duyệt bằng PIN. Phần mềm chỉ lưu để đối chiếu, không kê đơn.':
    'Orders with prescription drugs need the prescription (prescriber, patient, date) before payment; expired prescriptions are blocked. Specially controlled drugs need the responsible pharmacist to approve with a PIN. The software only records them for reference and does not prescribe.',
  'Tổng tiền và giảm giá đơn (F8)': 'Totals and order discount (F8)',
  'Kiểm tra số tiền khách cần trả. F8 giảm giá cả đơn; vượt hạn mức sẽ cần quản lý nhập PIN.': 'Check the amount due. F8 discounts the whole order; going over the limit needs a manager PIN.',
  'Thanh toán (F9)': 'Payment (F9)',
  'Tiền mặt (tự tính tiền thừa), chuyển khoản VietQR, thẻ, kết hợp hoặc ghi nợ. Hóa đơn in kèm số lô, hạn dùng.':
    'Cash (change is calculated), VietQR transfer, card, mixed or credit. Receipts show lot numbers and expiry dates.',
  'In lại đơn trước (F10)': 'Reprint last receipt (F10)',
  'Khách cần thêm một bản hóa đơn? Bấm đây hoặc F10.': 'Customer needs another copy? Click here or press F10.',
  'Phím tắt': 'Shortcuts',
  'Các phím tắt luôn hiện ở đây. Thuộc vài phím là bán nhanh hơn nhiều.': 'Shortcuts are always listed here. Learning a few makes selling much faster.',
  // Tour: Báo cáo
  'Báo cáo': 'Reports',
  'Doanh thu, lãi gộp, công nợ, đơn hủy; xuất Excel.': 'Revenue, gross profit, debts, voided orders; Excel export.',
  'Các loại báo cáo': 'Report types',
  'Doanh thu và lãi gộp, công nợ khách hàng, đơn hủy.': 'Revenue and gross profit, customer debts, voided orders.',
  'Khoảng ngày và cách nhóm': 'Date range and grouping',
  'Chọn hôm nay, tuần, tháng hoặc khoảng tùy ý; nhóm theo ngày, sản phẩm, danh mục, nhân viên hoặc hình thức thanh toán.':
    'Pick today, this week, this month or any range; group by day, product, category, staff or payment method.',
  'Số liệu tổng': 'Totals',
  'Doanh thu thuần, lãi gộp, bán ghi nợ và đơn hủy trong khoảng đã chọn.': 'Net revenue, gross profit, credit sales and voided orders in the selected range.',
  'Xuất Excel / CSV': 'Export Excel / CSV',
  'Tải báo cáo về máy để gửi kế toán hoặc lưu trữ.': 'Download the report for your accountant or records.',
  // Tour: In hóa đơn
  'In hóa đơn': 'Printing receipts',
  'Khổ giấy, in im lặng, in lại hóa đơn đã bán.': 'Paper size, silent printing, reprinting past receipts.',
  'Cài đặt in': 'Print settings',
  'Chọn khổ giấy 80 mm hoặc 58 mm. Bật "In im lặng" để in thẳng ra máy in mặc định, không hiện hộp thoại.':
    'Choose 80 mm or 58 mm paper. Turn on silent printing to print straight to the default printer without a dialog.',
  'In lại hóa đơn đã bán': 'Reprint a past receipt',
  'Bấm vào một đơn để xem chi tiết và in lại. Ở màn bán thuốc, F10 in lại đơn vừa bán.': 'Click an order to see details and reprint. On the sales screen, F10 reprints the last sale.',
  // Tour: Khách hàng
  'Khách hàng và công nợ': 'Customers and debts',
  'Khách hàng': 'Customers',
  'Tìm khách, xem sổ công nợ và lịch sử mua, thu nợ, thêm khách mới.':
    'Find customers, view the debt ledger and purchase history, collect debts, add new customers.',
  'Tìm khách': 'Find a customer',
  'Gõ tên, số điện thoại hoặc mã khách (không cần dấu). Đánh dấu "Chỉ khách đang nợ" để xem ai còn nợ.':
    'Type a name, phone number or customer code (accents optional). Tick "Only customers with debt" to see who still owes.',
  'Thêm khách': 'Add customer',
  'Danh sách khách': 'Customer list',
  'Mỗi dòng có nhóm giá, hạn mức nợ và số đang nợ. Bấm một khách để xem chi tiết; hướng dẫn tự đi tiếp khi chi tiết mở ra.':
    'Each row shows the price group, credit limit and current debt. Click a customer to see details; the guide moves on when they open.',
  'Sổ công nợ và thu nợ': 'Debt ledger and collection',
  'Số đang nợ, hạn mức, sổ công nợ từng lần phát sinh và lịch sử mua hàng. Khách trả nợ thì bấm "Thu nợ" và in phiếu thu.':
    'Current debt, credit limit, every ledger entry and the purchase history. When the customer pays, click "Collect debt" and print the receipt.',
  'Tên, số điện thoại, địa chỉ, nhóm giá (lẻ hoặc sỉ, như phòng khám, nhà thuốc mua lại); quản lý đặt được hạn mức nợ và nợ đầu kỳ.':
    'Name, phone, address, price group (retail or wholesale, such as clinics or pharmacies buying to resell); managers can set a credit limit and opening debt.',
  // Hành trình
  'Hướng dẫn đầy đủ': 'Complete walkthrough',
  'Đi lần lượt qua các màn chính, từ cài đặt nhà thuốc, nhập thuốc theo lô tới bán thuốc và xem báo cáo.':
    'Goes through the main screens in order, from pharmacy settings and receiving by lot to selling and reports.',
  'Tổng quan': 'Overview',
  'Tiếp: {screen} →': 'Next: {screen} →',
  'Màn {screen}/{screens} · Bước {current}/{total}': 'Screen {screen}/{screens} · Step {current}/{total}',
  'Bỏ qua': 'Skip',
  'Dừng hướng dẫn': 'Stop the guide',
  'Xem toàn bộ từ đầu': 'Start from the beginning',
  'Tiếp tục từ chỗ dừng': 'Continue where you left off',
  'Đang dừng ở: {screen}': 'Stopped at: {screen}',
  'Từ màn này đến hết': 'From this screen to the end',
  'Chỉ màn này': 'This screen only',
  'Hướng dẫn theo từng màn': 'Guides by screen',
  'Xem lại một màn riêng lẻ.': 'Replay a single screen.',
  'Chạy liền mạch qua {n} màn; màn tài khoản của bạn không dùng sẽ tự bỏ qua.': 'Runs through {n} screens in one go; screens your account cannot use are skipped.',
};

export default en;
