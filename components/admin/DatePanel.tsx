'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { formatLong } from '@/lib/calendar';
import { STATUS_LABEL, STATUS_STYLE, type AvailabilityRow, type Status } from '@/lib/types';
import { cn } from '@/lib/utils';

export type Payload = { status: Status; client_name: string; appointment_time: string; notes: string };
const STATUSES: Status[] = ['available', 'booked', 'unavailable', 'pending'];

export default function DatePanel({ date, row, saving, onSave, onClear, onClose }: {
  date: string; row?: AvailabilityRow; saving: boolean;
  onSave: (p: Payload) => void; onClear: () => void; onClose: () => void;
}) {
  const [status, setStatus] = useState<Status | null>(row?.status ?? null);
  const [client, setClient] = useState(row?.client_name ?? '');
  const [time, setTime] = useState(row?.appointment_time ?? '');
  const [notes, setNotes] = useState(row?.notes ?? '');
  const [err, setErr] = useState<string | null>(null);

  const fields = { client_name: client, appointment_time: time, notes };
  const mark = (s: Status) => { setStatus(s); setErr(null); onSave({ status: s, ...fields }); };

  return (
    <motion.aside
      initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col overflow-y-auto border-l border-white/10 bg-coal p-7 shadow-2xl" aria-label="Edit date"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="label">Selected date</p>
          <h2 className="mt-2 font-display text-3xl leading-tight">{formatLong(date)}</h2>
        </div>
        <button onClick={onClose} aria-label="Close panel" className="p-2 text-neutral-400 hover:text-white"><X /></button>
      </div>

      <fieldset className="mt-8">
        <legend className="label mb-3">Availability status</legend>
        <div className="grid grid-cols-2 gap-2">
          {STATUSES.map((s) => (
            <button key={s} type="button" onClick={() => { setStatus(s); setErr(null); }} aria-pressed={status === s}
              className={cn('px-3 py-3 text-xs tracking-[0.15em] transition', STATUS_STYLE[s], status === s ? 'ring-2 ring-white ring-offset-2 ring-offset-black' : 'opacity-50 hover:opacity-90')}>
              {STATUS_LABEL[s].toUpperCase()}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-8 space-y-6">
        <div><label className="label" htmlFor="cn">Client name (optional)</label><input id="cn" className="field" maxLength={120} value={client} onChange={(e) => setClient(e.target.value)} /></div>
        <div><label className="label" htmlFor="at">Appointment time (optional)</label><input id="at" className="field" maxLength={40} placeholder="e.g. 14:00" value={time} onChange={(e) => setTime(e.target.value)} /></div>
        <div><label className="label" htmlFor="nt">Notes (optional, private)</label><textarea id="nt" rows={4} maxLength={2000} className="field resize-none" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
      </div>

      {err && <p role="alert" className="mt-4 text-sm text-red-400">{err}</p>}

      <div className="mt-8 space-y-3">
        <button disabled={saving} className="btn btn-solid w-full" onClick={() => (status ? onSave({ status, ...fields }) : setErr('Choose a status first.'))}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button disabled={saving} onClick={() => mark('available')} className="border border-emerald-500/60 px-2 py-3 text-[10px] tracking-[0.12em] text-emerald-400 transition hover:bg-emerald-500 hover:text-black disabled:opacity-40">MARK AS AVAILABLE</button>
          <button disabled={saving} onClick={() => mark('booked')} className="border border-red-500/60 px-2 py-3 text-[10px] tracking-[0.12em] text-red-400 transition hover:bg-red-600 hover:text-white disabled:opacity-40">MARK AS BOOKED</button>
          <button disabled={saving} onClick={() => mark('unavailable')} className="border border-neutral-500/60 px-2 py-3 text-[10px] tracking-[0.12em] text-neutral-300 transition hover:bg-neutral-600 hover:text-white disabled:opacity-40">MARK AS UNAVAILABLE</button>
        </div>
        <button disabled={saving || !row} onClick={onClear} className="btn w-full">Clear date</button>
      </div>
    </motion.aside>
  );
}
