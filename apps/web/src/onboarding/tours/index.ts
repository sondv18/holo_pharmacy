// SPDX-License-Identifier: GPL-3.0-or-later
// Nội dung các tour của HOLO Pharmacy. Chỉ là dữ liệu: câu tiếng Việt gốc (dịch ở ../i18n.en.ts) + tên data-tour.
// Thêm tour mới: viết một TourDef, thêm vào TOURS, gắn data-tour="..." vào JSX của màn tương ứng,
// thêm bản dịch tiếng Anh vào ../i18n.en.ts. onboarding.test.ts tự kiểm tra selector có trong mã nguồn.
// Nguyên tắc nội dung: phần mềm chỉ ghi nhận, không gợi ý / thay thế thuốc, không tư vấn điều trị (BR-16).
import type { ChecklistItemDef, JourneyDef, TourDef } from '../types.ts';

const welcome: TourDef = {
  id: 'welcome',
  title: 'Chào mừng đến HOLO Pharmacy',
  screen: 'Tổng quan',
  summary: 'Làm quen menu, màn bán thuốc và danh sách việc cần làm.',
  routes: ['/'],
  steps: [
    {
      title: 'Chào mừng đến HOLO Pharmacy',
      body: 'Hướng dẫn sẽ đi lần lượt qua các màn chính của nhà thuốc. Bấm "Tiếp" để xem, "Bỏ qua" để dừng; mở lại và tiếp tục bất cứ lúc nào ở mục Hướng dẫn.',
    },
    {
      target: ['nav-main', 'nav-mobile-menu'],
      title: 'Menu chính',
      body: 'Các màn được chia theo nhóm: Bán hàng, Thuốc & kho, Quản trị. Bạn chỉ thấy các màn mà tài khoản được phép dùng.',
      side: 'right',
    },
    {
      target: 'nav-pos',
      device: 'desktop',
      title: 'Màn bán thuốc (F1)',
      body: 'Bấm đây hoặc phím F1 ở bất kỳ đâu để vào màn bán thuốc.',
      side: 'bottom',
    },
    {
      target: 'onb-checklist',
      route: '/',
      optional: true,
      title: 'Việc cần làm để bắt đầu',
      body: 'Danh sách 6 việc tự đánh dấu khi bạn làm xong (tính từ dữ liệu nhà thuốc). Bấm một việc để được hướng dẫn từng bước.',
      side: 'bottom',
    },
    {
      target: 'onb-help',
      title: 'Cần trợ giúp?',
      body: 'Nút ❓ ở góc màn hình mở hướng dẫn từ màn đang xem đến hết, hoặc chỉ màn đó. Trang Hướng dẫn trong menu cho xem lại toàn bộ hoặc tiếp tục từ chỗ dừng.',
      side: 'left',
    },
  ],
};

const storeInfo: TourDef = {
  id: 'store-info',
  title: 'Cài đặt nhà thuốc',
  screen: 'Cài đặt nhà thuốc',
  summary: 'Thông tin in trên hóa đơn, số ngày cận hạn, thời hạn đơn thuốc.',
  routes: ['/settings'],
  perms: ['settings.manage'],
  steps: [
    {
      target: 'settings-store',
      route: '/settings',
      title: 'Thông tin nhà thuốc',
      body: 'Điền số điện thoại, địa chỉ, mã số thuế và lời chào cuối hóa đơn. Các thông tin này được in trên hóa đơn.',
      side: 'bottom',
    },
    {
      target: 'settings-pharmacy',
      title: 'Hạn dùng và đơn thuốc',
      body: 'Đặt số ngày báo cận hạn (mặc định 90 ngày) và số ngày đơn thuốc còn giá trị. Kiểm tra quy định hiện hành trước khi đặt.',
      side: 'top',
    },
    {
      target: 'settings-save',
      title: 'Lưu cài đặt',
      body: 'Bấm "Lưu cài đặt" sau khi sửa. Việc này trong danh sách tự đánh dấu xong khi đã có số điện thoại hoặc địa chỉ.',
      side: 'bottom',
    },
  ],
};

const products: TourDef = {
  id: 'products',
  title: 'Danh mục thuốc',
  screen: 'Danh mục thuốc',
  summary: 'Thêm thuốc, hoạt chất, đơn vị Hộp / Vỉ / Viên, thuốc kê đơn, nhập từ Excel.',
  routes: ['/products'],
  perms: ['products.write'],
  steps: [
    {
      target: 'products-tabs',
      route: '/products',
      title: 'Thuốc, danh mục, đơn vị',
      body: 'Ba thẻ để quản lý danh sách thuốc và hàng hóa, nhóm hàng (danh mục) và đơn vị tính (Hộp, Vỉ, Viên, Chai...).',
      side: 'bottom',
    },
    {
      target: 'products-filter',
      title: 'Tìm và lọc',
      body: 'Gõ tên thuốc, hoạt chất, mã hàng hoặc quét mã vạch; lọc theo danh mục, đang bán hoặc ngừng bán.',
      side: 'bottom',
    },
    {
      target: 'products-import',
      title: 'Nhập nhiều thuốc từ Excel',
      body: 'Tải file mẫu, điền danh sách thuốc, xem trước rồi nhập một lần.',
      side: 'bottom',
    },
    {
      target: 'products-add',
      title: 'Thêm thuốc',
      body: 'Bấm "Thêm sản phẩm" để mở form. Hướng dẫn sẽ tự đi tiếp khi form hiện ra.',
      side: 'bottom',
      advanceWhen: { appear: 'product-form' },
    },
    {
      target: 'product-form',
      optional: true,
      title: 'Thông tin thuốc',
      body: 'Nhập tên, hoạt chất, hàm lượng, số đăng ký, đơn vị cơ bản và giá bán. Thêm đơn vị quy đổi (Hộp = 10 Vỉ, Vỉ = 10 Viên), đánh dấu thuốc kê đơn hoặc kiểm soát đặc biệt. Bấm Lưu khi xong.',
      side: 'top',
    },
  ],
};

const inventory: TourDef = {
  id: 'inventory',
  title: 'Nhập thuốc theo lô',
  screen: 'Nhập hàng & kho',
  summary: 'Phiếu nhập ghi số lô, hạn dùng, hóa đơn nhà cung cấp; xem tồn kho.',
  routes: ['/receipts', '/inventory'],
  perms: ['inventory.receive'],
  steps: [
    {
      target: 'receipts-new',
      route: '/receipts',
      title: 'Tạo phiếu nhập',
      body: 'Mỗi lần nhập thuốc từ nhà cung cấp tạo một phiếu: chọn thuốc, số lượng, giá nhập, số lô và hạn dùng của từng dòng; ghi số hóa đơn nhà cung cấp. Lô đã hết hạn không nhập được.',
      side: 'bottom',
    },
    {
      target: 'receipts-list',
      title: 'Xác nhận nhập kho',
      body: 'Đối chiếu hóa đơn, chứng từ nhà cung cấp với thuốc thực nhận, đánh dấu đã đối chiếu rồi bấm "Xác nhận nhập kho". Phiếu đã nhập kho không sửa được, chỉ hủy (tồn kho được trả lại).',
      side: 'top',
    },
    {
      target: 'inventory-stats',
      route: '/inventory',
      title: 'Tồn kho',
      body: 'Số mặt hàng, giá trị tồn theo giá vốn và số hàng đã hết.',
      side: 'bottom',
    },
    {
      target: 'inventory-filter',
      title: 'Thuốc sắp hết',
      body: 'Đánh dấu "Chỉ hàng hết / âm" để biết cần nhập gì. Bấm vào một dòng để xem thẻ kho (lịch sử nhập, xuất).',
      side: 'bottom',
    },
  ],
};

const lots: TourDef = {
  id: 'lots',
  title: 'Lô và hạn dùng',
  screen: 'Lô & hạn dùng',
  summary: 'Lô hết hạn, cận hạn, cách ly / thu hồi; truy vết lô đã bán cho ai.',
  routes: ['/lots'],
  perms: ['inventory.read'],
  steps: [
    {
      target: 'lots-stats',
      route: '/lots',
      title: 'Lô cần xử lý',
      body: 'Số lô hết hạn còn tồn (không bán được, cần trả nhà cung cấp hoặc hủy), lô cận hạn và lô đang cách ly / thu hồi.',
      side: 'bottom',
    },
    {
      target: 'lots-filter',
      title: 'Lọc lô',
      body: 'Xem lô cần chú ý, cận hạn, hết hạn hoặc tất cả lô còn tồn; tìm theo tên thuốc, hoạt chất hoặc số lô.',
      side: 'bottom',
    },
    {
      target: 'lots-list',
      title: 'Chi tiết và truy vết lô',
      body: 'Bấm vào một lô để xem lô nhập từ phiếu nào, đã bán ở hóa đơn nào; cách ly, thu hồi, trả nhà cung cấp hoặc lập biên bản hủy ngay trên lô (cần quyền tương ứng).',
      side: 'top',
    },
    {
      target: 'lots-export',
      title: 'Xuất Excel tồn theo lô',
      body: 'Tải danh sách lô đang lọc về máy để lưu trữ hoặc gửi kiểm tra.',
      side: 'left',
    },
  ],
};

const sales: TourDef = {
  id: 'sales',
  title: 'Bán thuốc',
  screen: 'Bán thuốc',
  summary: 'Tìm thuốc, xuất lô hạn gần trước, đơn thuốc, thanh toán và in lại.',
  routes: ['/pos'],
  perms: ['sales.create'],
  steps: [
    {
      target: 'pos-open-shift',
      route: '/pos',
      optional: true,
      title: 'Mở ca trước khi bán',
      body: 'Nhập tiền mặt đang có trong két rồi bấm "Mở ca". Hướng dẫn sẽ tự đi tiếp khi ca đã mở.',
      advanceWhen: { appear: 'pos-search' },
    },
    {
      target: 'pos-search',
      route: '/pos',
      title: 'Tìm thuốc (F3)',
      body: 'Quét mã vạch hoặc gõ tên thuốc, hoạt chất, mã hàng rồi Enter để thêm vào đơn. Phím F3 đưa con trỏ về ô này.',
      side: 'bottom',
    },
    {
      target: 'pos-drafts',
      title: 'Nhiều đơn cùng lúc (F2)',
      body: 'Mỗi tab là một đơn đang bán dở. F2 tạo đơn mới, Ctrl+Tab chuyển đơn: khách chưa trả xong vẫn phục vụ được khách khác.',
      side: 'bottom',
    },
    {
      target: 'pos-cart',
      title: 'Đơn hàng theo lô',
      body: 'Mỗi dòng ghi rõ số lô, hạn dùng sẽ xuất: máy tự lấy lô hạn gần trước và chặn lô đã hết hạn, đang cách ly hoặc thu hồi. Sửa số lượng bằng +/-, bấm vào đơn giá để giảm giá dòng.',
      side: 'top',
    },
    {
      target: 'pos-customer',
      title: 'Chọn khách (F4)',
      body: 'Gắn khách để theo dõi lịch sử mua hoặc ghi nợ. Không chọn = khách lẻ.',
      side: 'left',
    },
    {
      target: 'pos-rx',
      optional: true,
      title: 'Đơn thuốc',
      body: 'Đơn có thuốc kê đơn phải nhập đơn thuốc (bác sĩ, người bệnh, ngày kê) trước khi thanh toán; đơn quá hạn bị chặn. Thuốc kiểm soát đặc biệt cần dược sĩ phụ trách duyệt bằng PIN. Phần mềm chỉ lưu để đối chiếu, không kê đơn.',
      side: 'left',
    },
    {
      target: 'pos-totals',
      title: 'Tổng tiền và giảm giá đơn (F8)',
      body: 'Kiểm tra số tiền khách cần trả. F8 giảm giá cả đơn; vượt hạn mức sẽ cần quản lý nhập PIN.',
      side: 'left',
    },
    {
      target: 'pos-pay',
      title: 'Thanh toán (F9)',
      body: 'Tiền mặt (tự tính tiền thừa), chuyển khoản VietQR, thẻ, kết hợp hoặc ghi nợ. Hóa đơn in kèm số lô, hạn dùng.',
      side: 'top',
    },
    {
      target: 'pos-reprint',
      title: 'In lại đơn trước (F10)',
      body: 'Khách cần thêm một bản hóa đơn? Bấm đây hoặc F10.',
      side: 'top',
    },
    {
      target: 'pos-shortcuts',
      device: 'desktop',
      title: 'Phím tắt',
      body: 'Các phím tắt luôn hiện ở đây. Thuộc vài phím là bán nhanh hơn nhiều.',
      side: 'top',
    },
  ],
};

const reports: TourDef = {
  id: 'reports',
  title: 'Báo cáo',
  screen: 'Báo cáo',
  summary: 'Doanh thu, lãi gộp, công nợ, đơn hủy; xuất Excel.',
  routes: ['/reports'],
  perms: ['reports.view'],
  steps: [
    {
      target: 'reports-tabs',
      route: '/reports',
      title: 'Các loại báo cáo',
      body: 'Doanh thu và lãi gộp, công nợ khách hàng, đơn hủy.',
      side: 'bottom',
    },
    {
      target: 'reports-filter',
      optional: true,
      title: 'Khoảng ngày và cách nhóm',
      body: 'Chọn hôm nay, tuần, tháng hoặc khoảng tùy ý; nhóm theo ngày, sản phẩm, danh mục, nhân viên hoặc hình thức thanh toán.',
      side: 'bottom',
    },
    {
      target: 'reports-stats',
      optional: true,
      title: 'Số liệu tổng',
      body: 'Doanh thu thuần, lãi gộp, bán ghi nợ và đơn hủy trong khoảng đã chọn.',
      side: 'bottom',
    },
    {
      target: 'reports-export',
      title: 'Xuất Excel / CSV',
      body: 'Tải báo cáo về máy để gửi kế toán hoặc lưu trữ.',
      side: 'left',
    },
  ],
};

const printing: TourDef = {
  id: 'printing',
  title: 'In hóa đơn',
  summary: 'Khổ giấy, in im lặng, in lại hóa đơn đã bán.',
  routes: ['/sales'],
  perms: ['settings.manage'],
  steps: [
    {
      target: 'settings-print',
      route: '/settings',
      title: 'Cài đặt in',
      body: 'Chọn khổ giấy 80 mm hoặc 58 mm. Bật "In im lặng" để in thẳng ra máy in mặc định, không hiện hộp thoại.',
      side: 'top',
    },
    {
      target: 'sales-list',
      route: '/sales',
      title: 'In lại hóa đơn đã bán',
      body: 'Bấm vào một đơn để xem chi tiết và in lại. Ở màn bán thuốc, F10 in lại đơn vừa bán.',
      side: 'top',
    },
  ],
};

// Chưa có tour "Có gì mới": 0.1.0 là bản đầu tiên. Bản sau thêm TourDef với whatsNewVersion (xem docs/onboarding.md).
const customers: TourDef = {
  id: 'customers',
  title: 'Khách hàng và công nợ',
  screen: 'Khách hàng',
  summary: 'Tìm khách, xem sổ công nợ và lịch sử mua, thu nợ, thêm khách mới.',
  routes: ['/customers'],
  perms: ['customers.read'],
  steps: [
    {
      target: 'customers-filter',
      route: '/customers',
      title: 'Tìm khách',
      body: 'Gõ tên, số điện thoại hoặc mã khách (không cần dấu). Đánh dấu "Chỉ khách đang nợ" để xem ai còn nợ.',
      side: 'bottom',
    },
    {
      target: 'customers-add',
      optional: true,
      title: 'Thêm khách',
      body: 'Tên, số điện thoại, địa chỉ, nhóm giá (lẻ hoặc sỉ, như phòng khám, nhà thuốc mua lại); quản lý đặt được hạn mức nợ và nợ đầu kỳ.',
      side: 'bottom',
    },
    {
      target: 'customers-list',
      title: 'Danh sách khách',
      body: 'Mỗi dòng có nhóm giá, hạn mức nợ và số đang nợ. Bấm một khách để xem chi tiết; hướng dẫn tự đi tiếp khi chi tiết mở ra.',
      side: 'top',
      advanceWhen: { appear: 'customer-detail' },
    },
    {
      target: 'customer-detail',
      optional: true,
      title: 'Sổ công nợ và thu nợ',
      body: 'Số đang nợ, hạn mức, sổ công nợ từng lần phát sinh và lịch sử mua hàng. Khách trả nợ thì bấm "Thu nợ" và in phiếu thu.',
      side: 'bottom',
    },
  ],
};

export const TOURS: TourDef[] = [welcome, storeInfo, products, inventory, lots, sales, customers, reports, printing];

/**
 * Hành trình đầy đủ theo thứ tự nghiệp vụ nhà thuốc: cài đặt → danh mục thuốc → nhập thuốc theo lô → lô & hạn dùng
 * → bán thuốc → báo cáo. Màn người dùng không có quyền thì tự bỏ qua
 * (nhân viên bán thuốc: Tổng quan → Lô & hạn dùng → Bán thuốc).
 */
export const FULL_JOURNEY: JourneyDef = {
  id: 'journey-full',
  title: 'Hướng dẫn đầy đủ',
  summary: 'Đi lần lượt qua các màn chính, từ cài đặt nhà thuốc, nhập thuốc theo lô tới bán thuốc và xem báo cáo.',
  tourIds: ['welcome', 'store-info', 'products', 'inventory', 'lots', 'sales', 'customers', 'reports'],
  autoStartRoles: ['admin'],
};
export const JOURNEYS: JourneyDef[] = [FULL_JOURNEY];

/** Checklist người mới (chỉ hiện cho chủ nhà thuốc, xem CHECKLIST_PERM). */
export const CHECKLIST: ChecklistItemDef[] = [
  { id: 'store-info', title: 'Điền thông tin nhà thuốc', tourId: 'store-info', fact: 'storeInfo' },
  { id: 'first-product', title: 'Thêm thuốc đầu tiên', tourId: 'products', fact: 'hasProduct' },
  { id: 'stock', title: 'Nhập thuốc theo lô', tourId: 'inventory', fact: 'hasReceipt' },
  { id: 'lots', title: 'Kiểm tra lô cận hạn', tourId: 'lots', events: ['visit:/lots'] },
  { id: 'first-sale', title: 'Bán đơn thuốc đầu tiên', tourId: 'sales', fact: 'hasSale' },
  { id: 'reports', title: 'Xem báo cáo', tourId: 'reports', events: ['visit:/reports'] },
];

/** Quyền cần có để thấy checklist người mới (chủ nhà thuốc). */
export const CHECKLIST_PERM = 'settings.manage';
