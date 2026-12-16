// SPDX-License-Identifier: GPL-3.0-or-later
// Dữ liệu mẫu để dùng thử (chọn trong wizard). Toàn bộ hàng mẫu có tiền tố mã "DEMO".
// Tên thuốc dùng tên hoạt chất chung, không gắn nhãn hiệu thật; số đăng ký là số giả.
import { isoToday } from '@pharmacy/shared';
import type { Row } from '../db/database.ts';
import type { AppContext } from '../core/context.ts';
import { loadActor } from './auth.ts';
import { saveCategory, saveProduct } from './catalog.ts';
import { confirmReceipt, saveReceipt } from './inventory.ts';
import { saveCustomer, saveSupplier } from './partners.ts';

function addDays(iso: string, n: number): string {
  const t = Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)) + n);
  return new Date(t).toISOString().slice(0, 10);
}

export function seedSampleData(ctx: AppContext, adminId: string): void {
  const actor = loadActor(ctx, adminId, 'seed')!;
  const unit = (name: string) => ctx.db.get<Row>('SELECT id FROM units WHERE name = ?', name)!.id as string;
  const cat = {
    otc: saveCategory(ctx, actor, null, { name: 'Thuốc không kê đơn', active: true }),
    rx: saveCategory(ctx, actor, null, { name: 'Thuốc kê đơn', active: true }),
    supp: saveCategory(ctx, actor, null, { name: 'Thực phẩm chức năng', active: true }),
    med: saveCategory(ctx, actor, null, { name: 'Vật tư y tế', active: true }),
  };
  type U = { u: string; f: number; retail: number; whole?: number; bc?: string };
  type Drug = { ingredient?: string; strength?: string; form?: string; reg?: string; maker?: string; rx?: boolean; controlled?: boolean; lots?: boolean; storage?: string | null };
  const P = (sku: string, name: string, categoryId: string, units: U[], d: Drug = {}) =>
    saveProduct(ctx, actor, null, {
      sku,
      name,
      categoryId,
      trackInventory: true,
      active: true,
      trackLots: d.lots ?? true,
      rxRequired: d.rx ?? false,
      controlled: d.controlled ?? false,
      activeIngredient: d.ingredient ?? null,
      strength: d.strength ?? null,
      dosageForm: d.form ?? null,
      registrationNo: d.reg ?? null,
      manufacturer: d.maker ?? null,
      storageNote: d.storage === undefined ? 'Nơi khô, dưới 30°C, tránh ánh sáng' : d.storage,
      units: units.map((x) => ({
        unitId: unit(x.u),
        factor: x.f,
        isBase: x.f === 1,
        retailPriceMinor: x.retail,
        wholesalePriceMinor: x.whole ?? null,
        barcodes: x.bc ? [x.bc] : [],
        active: true,
      })),
    });
  const ids: Record<string, string> = {};
  ids.para = P(
    'DEMO01',
    'Paracetamol 500mg',
    cat.otc,
    [
      { u: 'Viên', f: 1, retail: 1000, bc: '2000000000015' },
      { u: 'Vỉ', f: 10, retail: 9000, bc: '2000000000022' },
      { u: 'Hộp', f: 100, retail: 85000, whole: 78000, bc: '2000000000039' },
    ],
    { ingredient: 'Paracetamol', strength: '500mg', form: 'Viên nén', reg: 'DEMO-VD-0001', maker: 'Công ty Dược Mẫu' },
  );
  ids.amox = P(
    'DEMO02',
    'Amoxicillin 500mg',
    cat.rx,
    [
      { u: 'Viên', f: 1, retail: 2000, bc: '2000000000046' },
      { u: 'Vỉ', f: 10, retail: 19000, bc: '2000000000053' },
      { u: 'Hộp', f: 100, retail: 180000, bc: '2000000000060' },
    ],
    { ingredient: 'Amoxicillin', strength: '500mg', form: 'Viên nang', reg: 'DEMO-VD-0002', maker: 'Công ty Dược Mẫu', rx: true },
  );
  ids.vitc = P(
    'DEMO03',
    'Vitamin C 500mg',
    cat.supp,
    [
      { u: 'Viên', f: 1, retail: 800, bc: '2000000000077' },
      { u: 'Lọ', f: 100, retail: 65000, bc: '2000000000084' },
    ],
    { ingredient: 'Acid ascorbic', strength: '500mg', form: 'Viên nén', reg: 'DEMO-VD-0003' },
  );
  ids.syrup = P('DEMO04', 'Siro ho thảo dược 100ml', cat.otc, [{ u: 'Chai', f: 1, retail: 45000, bc: '2000000000091' }], {
    form: 'Siro',
    reg: 'DEMO-VD-0004',
  });
  ids.saline = P('DEMO05', 'Natri clorid 0,9% 500ml', cat.otc, [{ u: 'Chai', f: 1, retail: 12000, bc: '2000000000107' }], {
    ingredient: 'Natri clorid',
    strength: '0,9%',
    form: 'Dung dịch',
    reg: 'DEMO-VD-0005',
  });
  ids.diaz = P(
    'DEMO06',
    'Diazepam 5mg (mẫu thuốc kiểm soát)',
    cat.rx,
    [
      { u: 'Viên', f: 1, retail: 1500, bc: '2000000000114' },
      { u: 'Vỉ', f: 10, retail: 14000, bc: '2000000000121' },
    ],
    { ingredient: 'Diazepam', strength: '5mg', form: 'Viên nén', reg: 'DEMO-VD-0006', rx: true, controlled: true },
  );
  ids.mask = P(
    'DEMO07',
    'Khẩu trang y tế 4 lớp',
    cat.med,
    [
      { u: 'Cái', f: 1, retail: 1000, bc: '2000000000138' },
      { u: 'Hộp', f: 50, retail: 40000, bc: '2000000000145' },
    ],
    { lots: false, storage: null },
  );

  const sup = saveSupplier(ctx, actor, null, { name: 'Công ty Dược Mẫu', phone: '0900000000', address: null, note: 'Dữ liệu mẫu', active: true });
  saveCustomer(ctx, actor, null, { name: 'Chị Lan (mẫu)', phone: '0911111111', groupId: null, creditLimitMinor: 500000, address: null, taxCode: null, note: null, active: true });
  saveCustomer(ctx, actor, null, { name: 'Phòng khám Mẫu', phone: '0922222222', groupId: null, creditLimitMinor: 5000000, address: null, taxCode: null, note: 'Khách mua sỉ mẫu', active: true });

  const baseUnitOf = (productId: string) =>
    ctx.db.get<Row>('SELECT pu.id FROM product_units pu JOIN product_variants v ON v.id = pu.variant_id WHERE v.product_id = ? AND pu.is_base = 1', productId)!.id as string;
  const today = isoToday(ctx.now(), ctx.tz());
  const L = (productId: string, qty: number, cost: number, lotNo: string | null, days: number | null) => ({
    productUnitId: baseUnitOf(productId),
    qtyMilli: qty * 1000,
    unitCostMinor: cost,
    lotNo,
    expiryDate: days === null ? null : addDays(today, days),
    mfgDate: days === null ? null : addDays(today, days - 730),
  });
  const rid = saveReceipt(ctx, actor, null, {
    supplierId: sup,
    supplierInvoiceNo: 'DEMO-HD-0001',
    note: 'Tồn đầu kỳ (dữ liệu mẫu)',
    items: [
      // Paracetamol: 2 lô, lô cận hạn được bán trước (FEFO)
      L(ids.para, 200, 600, 'PA2401', 45),
      L(ids.para, 500, 550, 'PA2507', 540),
      L(ids.amox, 300, 1200, 'AM2503', 400),
      L(ids.vitc, 400, 450, 'VC2412', 20),
      L(ids.vitc, 300, 450, 'VC2509', 600),
      L(ids.syrup, 24, 30000, 'SR2502', 300),
      L(ids.saline, 40, 8000, 'NS2506', 700),
      L(ids.diaz, 100, 900, 'DZ2504', 365),
      L(ids.mask, 500, 600, null, null),
    ],
  });
  confirmReceipt(ctx, actor, rid, { docChecked: true });
}
