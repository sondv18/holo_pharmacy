// SPDX-License-Identifier: GPL-3.0-or-later
// Giao diện nói đúng ngành nhà thuốc: không sót ví dụ bán lẻ của khuôn (lon, lốc, thùng, nước ngọt)
// và mô tả vai trò ở màn Người dùng có đủ dược sĩ phụ trách / nhân viên bán thuốc.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (p: string) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

describe('chữ đúng ngành nhà thuốc', () => {
  it('gợi ý đơn vị quy đổi dùng Viên / Vỉ / Hộp', () => {
    const src = read('apps/web/src/pages/Products.tsx');
    expect(src).not.toMatch(/Lốc = 6 Lon|Thùng = 24 Lon/);
    expect(src).toMatch(/Vỉ = 10 Viên/);
  });
  it('mô tả vai trò ở màn Người dùng', () => {
    const src = read('apps/web/src/pages/Users.tsx');
    expect(src).not.toMatch(/<b>\{t\('Thu ngân'\)\}<\/b>/);
    expect(src).toMatch(/<b>\{t\('Nhân viên bán thuốc'\)\}<\/b>/);
    expect(src).toMatch(/<b>\{t\('Dược sĩ phụ trách'\)\}<\/b>/);
  });
});
