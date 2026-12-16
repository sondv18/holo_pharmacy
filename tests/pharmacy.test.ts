// SPDX-License-Identifier: GPL-3.0-or-later
// Nghiệp vụ nhà thuốc: lô, hạn dùng, FEFO, đơn thuốc, thuốc kiểm soát, cách ly/thu hồi, trả NCC, hủy thuốc, kiểm kê theo lô.
// Mỗi test mang mã quy tắc BR-xx trong docs/02-dac-ta.md.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fefoPlan, expiryState, isoToday } from '@pharmacy/shared';
import { Client, idem, makeEnv, openShift, unitIdOf, type TestEnv } from './helpers.ts';
import { reconcileStock } from '../apps/server/src/application/inventory.ts';
import { reconcileLots } from '../apps/server/src/application/stock.ts';

let env: TestEnv;
let admin: Client;
let supplierId: string;

beforeEach(async () => {
  env = await makeEnv();
  admin = await Client.login(env);
  supplierId = (await admin.ok<any>('POST', '/suppliers', { name: 'NCC Dược Test', active: true })).id;
});
afterEach(async () => {
  expect(reconcileStock(env.ctx)).toEqual([]);
  expect(reconcileLots(env.ctx)).toEqual([]);
  await env.close();
});

const today = () => isoToday(env.clock.now, env.ctx.tz());
function day(n: number): string {
  const t = today();
  const d = new Date(Date.UTC(Number(t.slice(0, 4)), Number(t.slice(5, 7)) - 1, Number(t.slice(8, 10)) + n));
  return d.toISOString().slice(0, 10);
}
const DAY = 86_400_000;

async function drug(name: string, opts: { rx?: boolean; controlled?: boolean; barcodes?: [string, string, string] } = {}) {
  const bc = opts.barcodes ?? ['8930000001001', '8930000001002', '8930000001003'];
  const p = await admin.ok<any>('POST', '/products', {
    name,
    trackInventory: true,
    trackLots: true,
    rxRequired: opts.rx ?? false,
    controlled: opts.controlled ?? false,
    activeIngredient: 'Hoạt chất test',
    strength: '500mg',
    dosageForm: 'Viên nén',
    active: true,
    units: [
      { unitId: await unitIdOf(admin, 'Viên'), factor: 1, isBase: true, retailPriceMinor: 1000, barcodes: [bc[0]], active: true },
      { unitId: await unitIdOf(admin, 'Vỉ'), factor: 10, isBase: false, retailPriceMinor: 9000, barcodes: [bc[1]], active: true },
      { unitId: await unitIdOf(admin, 'Hộp'), factor: 100, isBase: false, retailPriceMinor: 85000, barcodes: [bc[2]], active: true },
    ],
  });
  return { p, unit: (f: number) => p.units.find((u: any) => u.factor === f).id as string };
}

type LotLine = { unitId: string; qty: number; lotNo: string; expiry: string; cost?: number };
async function receiveLots(lines: LotLine[], c: Client = admin) {
  const r = await c.ok<any>('POST', '/inventory/receipts', {
    supplierId,
    supplierInvoiceNo: 'HD-' + Math.random().toString(36).slice(2, 8),
    items: lines.map((l) => ({ productUnitId: l.unitId, qtyMilli: l.qty * 1000, unitCostMinor: l.cost ?? 500, lotNo: l.lotNo, expiryDate: l.expiry })),
  });
  return c.ok<any>('POST', `/inventory/receipts/${r.id}/confirm`, { docChecked: true });
}
async function lotsOf(variantId: string, extra = '') {
  return (await admin.ok<any>('GET', `/lots?variantId=${variantId}${extra}`)).items as any[];
}
const lotQty = (lots: any[], no: string) => lots.find((l) => l.lotNo === no)?.qtyMilli ?? 0;

async function draftWith(c: Client, barcode: string, qtyMilli: number) {
  const d = await c.ok<any>('POST', '/sales/drafts', {});
  return c.ok<any>('POST', `/sales/drafts/${d.id}/items`, { barcode, qtyMilli });
}
async function pay(c: Client, draftId: string, headers: Record<string, string> = {}, key = idem()) {
  const fresh = await c.ok<any>('GET', `/sales/drafts/${draftId}`);
  return c.req(
    'POST',
    `/sales/drafts/${draftId}/checkout`,
    { expectedVersion: fresh.version, payments: [{ method: 'cash', amountMinor: fresh.totals.totalMinor, tenderedMinor: fresh.totals.totalMinor }], debtMinor: 0 },
    { 'idempotency-key': key, ...headers },
  );
}
async function makeUser(role: 'cashier' | 'pharmacist' | 'manager', username: string, pin: string) {
  await admin.ok('POST', '/admin/users', { username, fullName: username, role, password: 'matkhau123', pin, active: true });
  return Client.login(env, username, 'matkhau123');
}
async function approve(c: Client, username: string, pin: string, permission: string) {
  return (await c.ok<any>('POST', '/auth/approve', { username, pin, permission })).token as string;
}

describe('Hàm thuần lô/hạn dùng', () => {
  it('BR-04 fefoPlan: hạn gần xuất trước, bỏ lô hết hạn/cách ly, chia nhiều lô', () => {
    const t = '2026-12-14';
    const lots = [
      { lotId: 'a', lotNo: 'A', expiryDate: '2027-06-01', status: 'active' as const, qtyMilli: 5000, createdAt: 1 },
      { lotId: 'b', lotNo: 'B', expiryDate: '2027-01-01', status: 'active' as const, qtyMilli: 3000, createdAt: 2 },
      { lotId: 'c', lotNo: 'C', expiryDate: '2026-12-13', status: 'active' as const, qtyMilli: 9000, createdAt: 0 },
      { lotId: 'd', lotNo: 'D', expiryDate: '2026-12-20', status: 'quarantine' as const, qtyMilli: 9000, createdAt: 0 },
    ];
    const r = fefoPlan(lots, 4000, t);
    expect(r.picks).toEqual([
      { lotId: 'b', lotNo: 'B', expiryDate: '2027-01-01', qtyMilli: 3000 },
      { lotId: 'a', lotNo: 'A', expiryDate: '2027-06-01', qtyMilli: 1000 },
    ]);
    expect(r.sellableMilli).toBe(8000);
    expect(r.expiredMilli).toBe(9000);
    expect(r.blockedMilli).toBe(9000);
    expect(fefoPlan(lots, 9000, t).shortMilli).toBe(1000);
  });
  it('BR-03/BR-05 expiryState: dùng được hết ngày hạn dùng; cận hạn theo số ngày cài đặt', () => {
    expect(expiryState('2026-12-14', '2026-12-14', 90)).toBe('near');
    expect(expiryState('2026-12-13', '2026-12-14', 90)).toBe('expired');
    expect(expiryState('2027-03-14', '2026-12-14', 90)).toBe('near');
    expect(expiryState('2027-03-15', '2026-12-14', 90)).toBe('ok');
  });
});

describe('Nhập kho theo lô', () => {
  it('BR-01 hàng theo lô phải có số lô + hạn dùng khi nhập', async () => {
    const d = await drug('Thuốc A');
    const r = await admin.ok<any>('POST', '/inventory/receipts', { supplierId, supplierInvoiceNo: 'HD1', items: [{ productUnitId: d.unit(1), qtyMilli: 10000, unitCostMinor: 500 }] });
    const c = await admin.post(`/inventory/receipts/${r.id}/confirm`, { docChecked: true });
    expect(c.statusCode).toBe(422);
    expect(c.json().code).toBe('LOT_REQUIRED');
  });

  it('BR-01 điều chỉnh kho hàng theo lô phải chỉ rõ lô; tồn lô = tồn tổng', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([{ unitId: d.unit(1), qty: 20, lotNo: 'L1', expiry: day(300) }]);
    const bad = await admin.post('/inventory/adjustments', { reason: 'damaged', items: [{ variantId: d.p.variantId, qtyDeltaMilli: -1000 }] });
    expect(bad.json().code).toBe('LOT_REQUIRED');
    const lot = (await lotsOf(d.p.variantId))[0];
    await admin.ok('POST', '/inventory/adjustments', { reason: 'damaged', items: [{ variantId: d.p.variantId, lotId: lot.id, qtyDeltaMilli: -1000 }] });
    expect(lotQty(await lotsOf(d.p.variantId), 'L1')).toBe(19000);
    expect((await admin.ok<any>('GET', `/products/${d.p.id}`)).qtyOnHandMilli).toBe(19000);
  });

  it('BR-06 không nhập lô đã hết hạn', async () => {
    const d = await drug('Thuốc A');
    const r = await admin.ok<any>('POST', '/inventory/receipts', {
      supplierId,
      supplierInvoiceNo: 'HD1',
      items: [{ productUnitId: d.unit(1), qtyMilli: 10000, unitCostMinor: 500, lotNo: 'OLD', expiryDate: day(-1) }],
    });
    const c = await admin.post(`/inventory/receipts/${r.id}/confirm`, { docChecked: true });
    expect(c.json().code).toBe('LOT_EXPIRED');
  });

  it('BR-07 nhập thuốc phải có NCC, số chứng từ và xác nhận đã kiểm tra chứng từ', async () => {
    const d = await drug('Thuốc A');
    const items = [{ productUnitId: d.unit(1), qtyMilli: 10000, unitCostMinor: 500, lotNo: 'L1', expiryDate: day(200) }];
    const noInv = await admin.ok<any>('POST', '/inventory/receipts', { supplierId, items });
    expect((await admin.post(`/inventory/receipts/${noInv.id}/confirm`, { docChecked: true })).json().code).toBe('RECEIPT_DOC_REQUIRED');
    const r = await admin.ok<any>('POST', '/inventory/receipts', { supplierId, supplierInvoiceNo: 'HD9', items });
    expect((await admin.post(`/inventory/receipts/${r.id}/confirm`, {})).json().code).toBe('RECEIPT_DOC_REQUIRED');
    const ok = await admin.ok<any>('POST', `/inventory/receipts/${r.id}/confirm`, { docChecked: true });
    expect(ok.docCheckedBy).toBeTruthy();
    expect(ok.items[0].lotNo).toBe('L1');
  });

  it('BR-08 cùng số lô nhưng khác hạn dùng bị từ chối; cùng lô cùng hạn thì cộng dồn', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([{ unitId: d.unit(1), qty: 10, lotNo: 'L1', expiry: day(200) }]);
    await receiveLots([{ unitId: d.unit(10), qty: 2, lotNo: 'L1', expiry: day(200) }]);
    expect(lotQty(await lotsOf(d.p.variantId), 'L1')).toBe(30000);
    const r = await admin.ok<any>('POST', '/inventory/receipts', {
      supplierId,
      supplierInvoiceNo: 'HD2',
      items: [{ productUnitId: d.unit(1), qtyMilli: 1000, unitCostMinor: 500, lotNo: 'L1', expiryDate: day(201) }],
    });
    expect((await admin.post(`/inventory/receipts/${r.id}/confirm`, { docChecked: true })).json().code).toBe('LOT_EXPIRY_MISMATCH');
  });
});

describe('Bán thuốc', () => {
  it('BR-04 + BR-15 FEFO: bán 1 hộp + 1 vỉ, xuất lô hạn gần trước, chia qua 2 lô, hóa đơn ghi lô', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([
      { unitId: d.unit(1), qty: 50, lotNo: 'XA', expiry: day(400) },
      { unitId: d.unit(1), qty: 80, lotNo: 'GAN', expiry: day(60) },
      { unitId: d.unit(1), qty: 100, lotNo: 'XB', expiry: day(500) },
    ]);
    await openShift(admin);
    let dr = await draftWith(admin, '8930000001003', 1000); // 1 hộp = 100 viên
    dr = await admin.ok<any>('POST', `/sales/drafts/${dr.id}/items`, { barcode: '8930000001002', qtyMilli: 1000 }); // 1 vỉ
    expect(dr.items[0].lotPreview.map((l: any) => [l.lotNo, l.qtyMilli])).toEqual([
      ['GAN', 80000],
      ['XA', 20000],
    ]);
    expect(dr.items[0].lotPreview[0].nearExpiry).toBe(true);
    expect(dr.items[1].lotPreview.map((l: any) => [l.lotNo, l.qtyMilli])).toEqual([['XA', 10000]]);
    const res = await pay(admin, dr.id);
    expect(res.statusCode).toBe(201);
    const lots = await lotsOf(d.p.variantId, '&includeEmpty=1');
    expect(lotQty(lots, 'GAN')).toBe(0);
    expect(lotQty(lots, 'XA')).toBe(20000);
    expect(lotQty(lots, 'XB')).toBe(100000);
    const sale = await admin.ok<any>('GET', `/sales/${res.json().saleId}`);
    expect(sale.items[0].lots.map((l: any) => l.lotNo)).toEqual(['GAN', 'XA']);
  });

  it('BR-03 chặn bán thuốc hết hạn: lô qua hạn không được chọn, không đủ hàng còn hạn thì từ chối', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([
      { unitId: d.unit(1), qty: 30, lotNo: 'SAPHET', expiry: day(2) },
      { unitId: d.unit(1), qty: 5, lotNo: 'CON', expiry: day(300) },
    ]);
    env.clock.now += 3 * DAY; // lô SAPHET đã hết hạn
    admin = await Client.login(env);
    await openShift(admin);
    const dr = await draftWith(admin, '8930000001001', 10000);
    expect(dr.items[0].sellableQtyMilli).toBe(5000);
    const res = await pay(admin, dr.id);
    expect(res.statusCode).toBe(409);
    expect(res.json().code).toBe('INSUFFICIENT_VALID_STOCK');
    expect(res.json().details.items[0].expiredMilli).toBe(30000);
    // cài đặt cho phép bán âm kho không áp dụng cho thuốc theo lô (BR-02)
    const s = await admin.ok<any>('GET', '/settings');
    await admin.ok('PUT', '/settings', { ...s, timezone: undefined, allowNegativeStock: true });
    expect((await pay(admin, dr.id)).json().code).toBe('INSUFFICIENT_VALID_STOCK');
    await admin.ok('PATCH', `/sales/drafts/${dr.id}/items/${dr.items[0].id}`, { qtyMilli: 5000 });
    expect((await pay(admin, dr.id)).statusCode).toBe(201);
    expect(lotQty(await lotsOf(d.p.variantId), 'SAPHET')).toBe(30000);
  });

  it('BR-05 cảnh báo cận hạn: danh sách lô cận hạn/hết hạn và số lô cần chú ý', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([
      { unitId: d.unit(1), qty: 10, lotNo: 'N1', expiry: day(30) },
      { unitId: d.unit(1), qty: 10, lotNo: 'OK1', expiry: day(365) },
      { unitId: d.unit(1), qty: 10, lotNo: 'E1', expiry: day(1) },
    ]);
    env.clock.now += 2 * DAY;
    admin = await Client.login(env);
    const near = (await admin.ok<any>('GET', '/lots?expiry=near')).items.map((l: any) => l.lotNo);
    expect(near).toEqual(['N1']);
    expect((await admin.ok<any>('GET', '/lots?expiry=expired')).items.map((l: any) => l.lotNo)).toEqual(['E1']);
    const sum = await admin.ok<any>('GET', '/lots/summary');
    expect(sum).toMatchObject({ expiredLots: 1, nearExpiryLots: 1, nearExpiryDays: 90 });
    const x = await admin.get('/lots?expiry=attention&format=xlsx');
    expect(x.statusCode).toBe(200);
    expect(x.headers['content-type']).toContain('spreadsheetml');
  });

  it('BR-09 thuốc kê đơn cần đơn thuốc còn hiệu lực; đơn thuốc lưu kèm hóa đơn', async () => {
    const d = await drug('Kháng sinh', { rx: true });
    await receiveLots([{ unitId: d.unit(1), qty: 50, lotNo: 'K1', expiry: day(300) }]);
    await openShift(admin);
    const dr = await draftWith(admin, '8930000001002', 1000);
    expect(dr.needsPrescription).toBe(true);
    expect((await pay(admin, dr.id)).json().code).toBe('PRESCRIPTION_REQUIRED');
    const rx = { rxCode: 'DT-001', prescriberName: 'BS Test', facility: 'Phòng khám Test', patientName: 'Bệnh nhân Test', patientBirthYear: 1990, issuedDate: day(-6) };
    await admin.ok('PUT', `/sales/drafts/${dr.id}/prescription`, rx);
    expect((await pay(admin, dr.id)).json().code).toBe('PRESCRIPTION_EXPIRED');
    await admin.ok('PUT', `/sales/drafts/${dr.id}/prescription`, { ...rx, issuedDate: day(1) });
    expect((await pay(admin, dr.id)).json().code).toBe('PRESCRIPTION_INVALID');
    await admin.ok('PUT', `/sales/drafts/${dr.id}/prescription`, { ...rx, issuedDate: day(-2) });
    const res = await pay(admin, dr.id);
    expect(res.statusCode).toBe(201);
    const sale = await admin.ok<any>('GET', `/sales/${res.json().saleId}`);
    expect(sale.prescription).toMatchObject({ rxCode: 'DT-001', patientName: 'Bệnh nhân Test' });
  });

  it('BR-10 thuốc kiểm soát đặc biệt: nhân viên bán thuốc cần dược sĩ phụ trách duyệt PIN', async () => {
    const d = await drug('Thuốc hướng thần', { rx: true, controlled: true });
    await receiveLots([{ unitId: d.unit(1), qty: 50, lotNo: 'H1', expiry: day(300) }]);
    await makeUser('pharmacist', 'duocsi', '4321');
    const staff = await makeUser('cashier', 'nhanvien', '1111');
    const mgr = await makeUser('manager', 'quanly', '2222');
    await openShift(staff);
    const dr = await draftWith(staff, '8930000001001', 5000);
    await staff.ok('PUT', `/sales/drafts/${dr.id}/prescription`, { prescriberName: 'BS A', patientName: 'BN B', issuedDate: day(0) });
    const r1 = await pay(staff, dr.id);
    expect(r1.statusCode).toBe(428);
    expect(r1.json().details.permission).toBe('pharmacy.controlled');
    // quản lý không phải dược sĩ: không duyệt được
    expect((await mgr.post('/auth/approve', { username: 'quanly', pin: '2222', permission: 'pharmacy.controlled' })).statusCode).toBeGreaterThanOrEqual(400);
    const token = await approve(staff, 'duocsi', '4321', 'pharmacy.controlled');
    const r2 = await pay(staff, dr.id, { 'x-approval-token': token });
    expect(r2.statusCode).toBe(201);
    const log = env.ctx.db.get<any>("SELECT approver_id FROM audit_logs WHERE action = 'sale.checkout' ORDER BY created_at DESC LIMIT 1");
    expect(log.approver_id).toBeTruthy();
  });

  it('BR-17 hủy đơn bán hoàn về đúng lô đã xuất', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([
      { unitId: d.unit(1), qty: 5, lotNo: 'L1', expiry: day(100), cost: 400 },
      { unitId: d.unit(1), qty: 50, lotNo: 'L2', expiry: day(200), cost: 600 },
    ]);
    await openShift(admin);
    const dr = await draftWith(admin, '8930000001002', 1000);
    const res = await pay(admin, dr.id);
    let lots = await lotsOf(d.p.variantId, '&includeEmpty=1');
    expect([lotQty(lots, 'L1'), lotQty(lots, 'L2')]).toEqual([0, 45000]);
    await admin.ok('POST', `/sales/${res.json().saleId}/void`, { reason: 'Khách đổi ý' });
    lots = await lotsOf(d.p.variantId, '&includeEmpty=1');
    expect([lotQty(lots, 'L1'), lotQty(lots, 'L2')]).toEqual([5000, 50000]);
  });

  it('BR-18 chống gửi trùng: thanh toán cùng Idempotency-Key chỉ trừ lô một lần', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([{ unitId: d.unit(1), qty: 50, lotNo: 'L1', expiry: day(100) }]);
    await openShift(admin);
    const dr = await draftWith(admin, '8930000001002', 1000);
    const key = idem();
    const a = await pay(admin, dr.id, {}, key);
    const b = await pay(admin, dr.id, {}, key);
    expect(a.json().saleId).toBe(b.json().saleId);
    expect(lotQty(await lotsOf(d.p.variantId), 'L1')).toBe(40000);
  });
});

describe('Cách ly, thu hồi, truy vết', () => {
  it('BR-11 lô cách ly/thu hồi không bán được; nhân viên cần duyệt; thu hồi không quay lại lưu hành', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([
      { unitId: d.unit(1), qty: 20, lotNo: 'BAD', expiry: day(60) },
      { unitId: d.unit(1), qty: 5, lotNo: 'GOOD', expiry: day(300) },
    ]);
    const bad = (await lotsOf(d.p.variantId)).find((l) => l.lotNo === 'BAD');
    await makeUser('pharmacist', 'duocsi', '4321');
    const staff = await makeUser('cashier', 'nhanvien', '1111');
    const r = await staff.post(`/lots/${bad.id}/status`, { status: 'quarantine', reason: 'Nghi biến màu' });
    expect(r.statusCode).toBe(428);
    const token = await approve(staff, 'duocsi', '4321', 'lots.manage');
    const q = await staff.ok<any>('POST', `/lots/${bad.id}/status`, { status: 'quarantine', reason: 'Nghi biến màu' }, { 'x-approval-token': token });
    expect(q.status).toBe('quarantine');
    expect(q.events[0]).toMatchObject({ from: 'active', to: 'quarantine', approverName: 'duocsi' });
    await openShift(admin);
    const dr = await draftWith(admin, '8930000001001', 10000);
    expect(dr.items[0].sellableQtyMilli).toBe(5000);
    expect((await pay(admin, dr.id)).json().code).toBe('INSUFFICIENT_VALID_STOCK');
    await admin.ok('POST', `/lots/${bad.id}/status`, { status: 'recalled', reason: 'Công văn thu hồi số 01' });
    const back = await admin.post(`/lots/${bad.id}/status`, { status: 'active', reason: 'Thử đưa lại' });
    expect(back.json().code).toBe('LOT_RECALLED');
  });

  it('BR-12 truy vết lô: nhập từ NCC nào, bán hóa đơn nào cho ai, còn bao nhiêu', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([{ unitId: d.unit(1), qty: 100, lotNo: 'TR1', expiry: day(300) }]);
    const cus = await admin.ok<any>('POST', '/customers', { name: 'Khách Truy Vết', phone: '0909000111', active: true });
    await openShift(admin);
    const dr = await draftWith(admin, '8930000001002', 2000);
    await admin.ok('PATCH', `/sales/drafts/${dr.id}`, { customerId: cus.id });
    const res = await pay(admin, dr.id);
    const lot = (await lotsOf(d.p.variantId))[0];
    const t = await admin.ok<any>('GET', `/lots/${lot.id}/trace`);
    expect(t.receipts[0].supplierName).toBe('NCC Dược Test');
    expect(t.sales).toHaveLength(1);
    expect(t.sales[0]).toMatchObject({ invoiceNo: res.json().invoiceNo, customerName: 'Khách Truy Vết', phone: '0909000111', qtyMilli: 20000 });
    expect(t.soldMilli).toBe(20000);
    expect(t.lot.qtyMilli).toBe(80000);
  });
});

describe('Trả NCC, hủy thuốc, kiểm kê theo lô', () => {
  it('BR-14 hủy thuốc cần biên bản (hình thức hủy, người chứng kiến) và quyền; chống gửi trùng', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([{ unitId: d.unit(1), qty: 30, lotNo: 'H1', expiry: day(10) }]);
    const lot = (await lotsOf(d.p.variantId))[0];
    const base = { type: 'disposal', reason: 'Thuốc vỡ, ẩm mốc', items: [{ lotId: lot.id, qtyMilli: 10000 }] };
    const miss = await admin.req('POST', '/lot-docs', base, { 'idempotency-key': idem() });
    expect(miss.json().code).toBe('DISPOSAL_MINUTES_REQUIRED');
    const staff = await makeUser('cashier', 'nhanvien', '1111');
    const full = { ...base, method: 'Nghiền, chôn lấp theo quy định', witnesses: 'Nguyễn Văn A - Dược sĩ; Trần Thị B - Thủ kho' };
    expect((await staff.req('POST', '/lot-docs', full, { 'idempotency-key': idem() })).statusCode).toBe(428);
    const key = idem();
    const a = await admin.req('POST', '/lot-docs', full, { 'idempotency-key': key });
    const b = await admin.req('POST', '/lot-docs', full, { 'idempotency-key': key });
    expect(a.statusCode).toBe(201);
    expect(a.json().id).toBe(b.json().id);
    expect(a.json().docNo).toMatch(/^HH-/);
    expect(a.json().items[0]).toMatchObject({ lotNo: 'H1', qtyMilli: 10000 });
    expect(lotQty(await lotsOf(d.p.variantId), 'H1')).toBe(20000);
    // không hủy quá tồn lô
    const over = await admin.req('POST', '/lot-docs', { ...full, items: [{ lotId: lot.id, qtyMilli: 999000 }] }, { 'idempotency-key': idem() });
    expect(over.json().code).toBe('INSUFFICIENT_LOT_STOCK');
  });

  it('BR-14 trả nhà cung cấp theo lô (lô thu hồi vẫn trả được)', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([{ unitId: d.unit(1), qty: 30, lotNo: 'R1', expiry: day(100) }]);
    const lot = (await lotsOf(d.p.variantId))[0];
    await admin.ok('POST', `/lots/${lot.id}/status`, { status: 'recalled', reason: 'Thu hồi theo công văn' });
    const r = await admin.req('POST', '/lot-docs', { type: 'supplier_return', supplierId, reason: 'Trả lô thu hồi', items: [{ lotId: lot.id, qtyMilli: 30000 }] }, { 'idempotency-key': idem() });
    expect(r.statusCode).toBe(201);
    expect(r.json().docNo).toMatch(/^TN-/);
    expect(lotQty(await lotsOf(d.p.variantId, '&includeEmpty=1'), 'R1')).toBe(0);
    const card = await admin.ok<any>('GET', `/inventory/stock-card/${d.p.variantId}?from=${day(-1)}&to=${day(1)}`);
    expect(card.rows.at(-1)).toMatchObject({ type: 'supplier_return', lotNo: 'R1', outMilli: 30000 });
  });

  it('BR-13 kiểm kê theo từng lô: chênh lệch ghi vào đúng lô', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([
      { unitId: d.unit(1), qty: 30, lotNo: 'K1', expiry: day(100) },
      { unitId: d.unit(1), qty: 40, lotNo: 'K2', expiry: day(200) },
    ]);
    const c = await admin.ok<any>('POST', '/inventory/counts', {});
    expect(c.lots.map((l: any) => l.lotNo)).toEqual(['K1', 'K2']);
    const bad = await admin.req('PATCH', `/inventory/counts/${c.id}/items`, { items: [{ variantId: d.p.variantId, countedQtyMilli: 1 }] });
    expect(bad.json().code).toBe('LOT_REQUIRED');
    const k1 = c.lots.find((l: any) => l.lotNo === 'K1').lotId;
    const k2 = c.lots.find((l: any) => l.lotNo === 'K2').lotId;
    await admin.ok('PATCH', `/inventory/counts/${c.id}/items`, { lots: [{ lotId: k1, countedQtyMilli: 28000 }, { lotId: k2, countedQtyMilli: 41000 }] });
    const done = await admin.ok<any>('POST', `/inventory/counts/${c.id}/confirm`);
    expect(done.lots.map((l: any) => l.diffQtyMilli)).toEqual([-2000, 1000]);
    const lots = await lotsOf(d.p.variantId);
    expect([lotQty(lots, 'K1'), lotQty(lots, 'K2')]).toEqual([28000, 41000]);
  });

  it('BR-01 không bật/tắt quản lý lô khi mặt hàng đã có giao dịch kho', async () => {
    const d = await drug('Thuốc A');
    await receiveLots([{ unitId: d.unit(1), qty: 10, lotNo: 'L1', expiry: day(100) }]);
    const p = d.p;
    const r = await admin.req('PUT', `/products/${p.id}`, {
      name: p.name,
      trackInventory: true,
      trackLots: false,
      active: true,
      units: p.units.map((u: any) => ({ id: u.id, unitId: u.unitId, factor: u.factor, isBase: u.isBase, retailPriceMinor: u.retailPriceMinor, barcodes: u.barcodes, active: true })),
    });
    expect(r.statusCode).toBe(422);
  });
});

describe('Dữ liệu mẫu', () => {
  it('BR-04 dữ liệu mẫu có thuốc nhiều lô, lô cận hạn bán trước', async () => {
    await env.close();
    env = await makeEnv({ sample: true });
    admin = await Client.login(env);
    const near = (await admin.ok<any>('GET', '/lots?expiry=near')).items.map((l: any) => l.lotNo);
    expect(near).toEqual(expect.arrayContaining(['VC2412', 'PA2401']));
    await openShift(admin);
    const dr = await draftWith(admin, '2000000000022', 1000); // 1 vỉ Paracetamol
    expect(dr.items[0].lotPreview[0].lotNo).toBe('PA2401');
    expect((await pay(admin, dr.id)).statusCode).toBe(201);
    supplierId = '';
  });
});
