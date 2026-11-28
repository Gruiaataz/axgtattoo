'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Paperclip, X } from 'lucide-react';
import { formatLong } from '@/lib/calendar';

const SIZES = ['Small (up to 5 cm)', 'Medium (5–15 cm)', 'Large (15–30 cm)', 'Extra large (sleeve / back piece)', 'Not sure yet'];
const MAX = 8 * 1024 * 1024;

export default function BookingForm({ date, onClearDate }: { date: string | null; onClearDate: () => void }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    if (date) fd.set('preferred_date', date);
    if (file) fd.set('reference', file); else fd.delete('reference');
    setStatus('sending');
    try {
      const res = await fetch('/api/inquiry', { method: 'POST', body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || 'Something went wrong. Please try again.');
      setStatus('done');
    } catch (err: any) {
      setError(err.message);
      setStatus('idle');
    }
  }

  return (
    <AnimatePresence mode="wait">
      {status === 'done' ? (
        <motion.div key="ok" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border border-white/15 p-10 text-center" role="status">
          <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-white text-ink"><Check /></span>
          <h3 className="font-display text-3xl uppercase">Request received</h3>
          <p className="mx-auto mt-4 max-w-md text-neutral-400">Thank you. This is a booking request, not a confirmed appointment. Alex will review it and contact you to confirm the date and details.</p>
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={submit} className="grid gap-x-10 gap-y-9 md:grid-cols-2" exit={{ opacity: 0 }}>
          <div><label className="label" htmlFor="full_name">Full name *</label><input id="full_name" name="full_name" required minLength={2} maxLength={100} autoComplete="name" className="field" /></div>
          <div><label className="label" htmlFor="email">Email address *</label><input id="email" name="email" type="email" required maxLength={200} autoComplete="email" className="field" /></div>
          <div><label className="label" htmlFor="instagram">Instagram username</label><input id="instagram" name="instagram" maxLength={31} placeholder="@username" className="field" /></div>
          <div>
            <span className="label">Preferred date</span>
            <div className="flex min-h-[3.1rem] items-center justify-between border-b border-white/20 py-3 text-base">
              {date ? (<><span>{formatLong(date)}</span><button type="button" onClick={onClearDate} aria-label="Clear date" className="text-neutral-500 hover:text-white"><X size={18} /></button></>)
                : <span className="text-neutral-600">Choose an available date in the calendar above (optional)</span>}
            </div>
          </div>
          <div className="md:col-span-2"><label className="label" htmlFor="description">Tattoo idea / description *</label><textarea id="description" name="description" required minLength={10} maxLength={2000} rows={4} className="field resize-none" placeholder="Tell me about your idea, the story behind it, the style you like…" /></div>
          <div><label className="label" htmlFor="placement">Tattoo placement</label><input id="placement" name="placement" maxLength={100} placeholder="e.g. forearm, shoulder, ribs" className="field" /></div>
          <div><label className="label" htmlFor="size">Approximate size</label>
            <select id="size" name="size" defaultValue="" className="field"><option value="" disabled>Select size</option>{SIZES.map((s) => <option key={s}>{s}</option>)}</select>
          </div>
          <div className="md:col-span-2">
            <span className="label">Reference image</span>
            <label className="mt-3 flex cursor-pointer items-center gap-3 border border-dashed border-white/25 px-5 py-5 text-sm text-neutral-400 transition hover:border-white hover:text-white">
              <Paperclip size={18} /> {file ? file.name : 'Upload a reference (JPG, PNG or WEBP, max 8 MB)'}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                if (f && f.size > MAX) { setError('Reference image must be under 8 MB.'); e.target.value = ''; setFile(null); return; }
                setError(null); setFile(f);
              }} />
            </label>
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          <div className="md:col-span-2">
            {error && <p role="alert" className="mb-5 border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
            <button type="submit" disabled={status === 'sending'} className="btn btn-solid w-full sm:w-auto">{status === 'sending' ? 'Sending…' : 'Send booking request'}</button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
