// SPDX-License-Identifier: GPL-3.0-or-later
// Đơn thuốc gắn với đơn bán (thuốc kê đơn) và hiển thị lô xuất theo FEFO trên từng dòng.
import { useState } from 'react';
import { FileText } from 'lucide-react';
import type { DraftDto, DraftItemDto } from '@pharmacy/shared';
import { api, errMsg } from '../../lib/api.ts';
import { qty } from '../../lib/format.ts';
import { todayIso } from '../../lib/format.ts';
import { t, viDates } from '../../lib/i18n.ts';
import { Alert, Badge, Button, Field, Input, Modal, Textarea } from '../../components/ui.tsx';

/** Nhãn thuốc và lô dự kiến xuất cho một dòng hàng. */
export function LineDrugInfo({ item }: { item: DraftItemDto }) {
  return (
    <>
      {item.controlled ? <Badge color="red">{t('Kiểm soát đặc biệt')}</Badge> : item.rxRequired ? <Badge color="amber">{t('Kê đơn')}</Badge> : null}
      {item.lotPreview.map((l) => (
        <span key={l.lotNo} className={l.nearExpiry ? 'font-semibold text-amber-700' : ''} title={t('Lô xuất theo FEFO (hết hạn trước xuất trước)')}>
          {t('Lô {lot} · HSD {d}', { lot: l.lotNo, d: l.expiryDate })} ({qty(l.qtyMilli)})
        </span>
      ))}
    </>
  );
}

/** Tồn còn bán được (thuốc theo lô: chỉ lô còn hạn, đang lưu hành). */
export const lineAvailable = (it: DraftItemDto) => (it.trackLots ? it.sellableQtyMilli : it.qtyOnHandMilli);

export function PrescriptionBox({ draft, onOpen }: { draft: DraftDto; onOpen: () => void }) {
  const rx = draft.prescription;
  if (!draft.needsPrescription && !rx) {
    return (
      <button className="text-left text-xs text-slate-500 underline decoration-dotted underline-offset-4" onClick={onOpen}>
        <FileText size={12} className="mr-1 inline" />
        {t('Nhập đơn thuốc')}
      </button>
    );
  }
  return (
    <div className={rx ? 'rounded-xl border border-slate-200 bg-white p-3 text-sm' : 'rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm'}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">
          <FileText size={14} className="mr-1 inline" />
          {t('Đơn thuốc')}
        </span>
        <Button size="sm" variant="outline" onClick={onOpen}>
          {rx ? t('Sửa') : t('Nhập đơn thuốc')}
        </Button>
      </div>
      {rx ? (
        <div className="mt-1 text-xs text-slate-600">
          {[rx.rxCode, rx.prescriberName, rx.facility].filter(Boolean).join(' · ')}
          <br />
          {t('Người bệnh')}: {rx.patientName}
          {rx.patientBirthYear ? ` (${rx.patientBirthYear})` : ''} · {t('Ngày kê')}: {viDates(rx.issuedDate)}
        </div>
      ) : (
        <div className="mt-1 text-xs text-amber-800">{t('Đơn có thuốc kê đơn: cần nhập thông tin đơn thuốc trước khi thanh toán.')}</div>
      )}
    </div>
  );
}

export function PrescriptionDialog({ draft, onClose, onSaved }: { draft: DraftDto; onClose: () => void; onSaved: (d: DraftDto) => void }) {
  const rx = draft.prescription;
  const [f, setF] = useState({
    rxCode: rx?.rxCode ?? '',
    prescriberName: rx?.prescriberName ?? '',
    facility: rx?.facility ?? '',
    patientName: rx?.patientName ?? '',
    patientBirthYear: rx?.patientBirthYear ? String(rx.patientBirthYear) : '',
    patientPhone: rx?.patientPhone ?? '',
    issuedDate: rx?.issuedDate ?? todayIso(),
    note: rx?.note ?? '',
  });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const save = async () => {
    setErr(null);
    setBusy(true);
    try {
      const d = await api.put<DraftDto>(`/sales/drafts/${draft.id}/prescription`, {
        rxCode: f.rxCode.trim() || null,
        prescriberName: f.prescriberName.trim(),
        facility: f.facility.trim() || null,
        patientName: f.patientName.trim(),
        patientBirthYear: f.patientBirthYear ? Number(f.patientBirthYear) : null,
        patientPhone: f.patientPhone.trim() || null,
        issuedDate: f.issuedDate,
        note: f.note.trim() || null,
      });
      onSaved(d);
      onClose();
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    setBusy(true);
    try {
      onSaved(await api.del<DraftDto>(`/sales/drafts/${draft.id}/prescription`));
      onClose();
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={t('Thông tin đơn thuốc')}
      footer={
        <>
          {rx && (
            <Button variant="ghost" onClick={() => void remove()} disabled={busy}>
              {t('Bỏ đơn thuốc')}
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>
            {t('Hủy')}
          </Button>
          <Button onClick={() => void save()} loading={busy} disabled={!f.prescriberName.trim() || !f.patientName.trim() || !f.issuedDate}>
            {t('Lưu')}
          </Button>
        </>
      }
    >
      <div className="grid gap-3 md:grid-cols-2">
        <Field label={t('Mã đơn thuốc')}>
          <Input autoFocus value={f.rxCode} onChange={set('rxCode')} maxLength={40} />
        </Field>
        <Field label={t('Ngày kê *')}>
          <Input type="date" value={f.issuedDate} onChange={set('issuedDate')} />
        </Field>
        <Field label={t('Bác sĩ kê đơn *')}>
          <Input value={f.prescriberName} onChange={set('prescriberName')} maxLength={120} />
        </Field>
        <Field label={t('Cơ sở khám chữa bệnh')}>
          <Input value={f.facility} onChange={set('facility')} maxLength={160} />
        </Field>
        <Field label={t('Họ tên người bệnh *')}>
          <Input value={f.patientName} onChange={set('patientName')} maxLength={120} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label={t('Năm sinh')}>
            <Input inputMode="numeric" value={f.patientBirthYear} onChange={(e) => setF({ ...f, patientBirthYear: e.target.value.replace(/\D/g, '').slice(0, 4) })} />
          </Field>
          <Field label={t('Điện thoại')}>
            <Input value={f.patientPhone} onChange={set('patientPhone')} maxLength={30} />
          </Field>
        </div>
        <Field label={t('Ghi chú')} className="md:col-span-2">
          <Textarea rows={2} value={f.note} onChange={set('note')} maxLength={500} />
        </Field>
      </div>
      <p className="mt-3 text-xs text-slate-500">{t('Phần mềm chỉ lưu thông tin đơn thuốc để đối chiếu, không kê đơn, không tự thay thế thuốc và không tư vấn điều trị. Dược sĩ chịu trách nhiệm chuyên môn khi bán thuốc.')}</p>
      {err && (
        <div className="mt-2">
          <Alert kind="error">{err}</Alert>
        </div>
      )}
    </Modal>
  );
}
