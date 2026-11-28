'use client';
import type { SupabaseClient } from '@supabase/supabase-js';
import { formatLong } from '@/lib/calendar';
import type { Inquiry } from '@/lib/types';

export default function InquiriesTab({ sb, inquiries, reload, openDate, notify }: {
  sb: SupabaseClient; inquiries: Inquiry[]; reload: () => void;
  openDate: (d: string) => void; notify: (t: 'ok' | 'err', m: string) => void;
}) {
  async function setStatus(id: string, status: Inquiry['status']) {
    const { error } = await sb.from('inquiries').update({ status }).eq('id', id);
    if (error) notify('err', error.message); else { notify('ok', 'Inquiry updated'); reload(); }
  }
  async function view(path: string) {
    const { data, error } = await sb.storage.from('references').createSignedUrl(path, 120);
    if (error || !data) notify('err', 'Could not open the reference image'); else window.open(data.signedUrl, '_blank', 'noopener');
  }
  async function remove(i: Inquiry) {
    if (!confirm(`Delete the inquiry from ${i.full_name}?`)) return;
    if (i.reference_path) await sb.storage.from('references').remove([i.reference_path]);
    const { error } = await sb.from('inquiries').delete().eq('id', i.id);
    if (error) notify('err', error.message); else { notify('ok', 'Inquiry deleted'); reload(); }
  }

  if (!inquiries.length) return <p className="panel p-10 text-neutral-500">No booking inquiries yet. New requests from the public site will appear here.</p>;

  return (
    <ul className="space-y-4">
      {inquiries.map((i) => (
        <li key={i.id} className="panel p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-display text-2xl">{i.full_name}</p>
              <p className="mt-1 text-sm text-neutral-400">
                <a className="underline underline-offset-4" href={`mailto:${i.email}`}>{i.email}</a>
                {i.instagram && <> · <a className="underline underline-offset-4" href={`https://instagram.com/${i.instagram}`} target="_blank" rel="noopener noreferrer">@{i.instagram}</a></>}
              </p>
              <p className="mt-1 text-xs text-neutral-600">{new Date(i.created_at).toLocaleString('en-GB')}</p>
            </div>
            <select aria-label="Inquiry status" value={i.status} onChange={(e) => setStatus(i.id, e.target.value as Inquiry['status'])} className="border border-white/20 bg-transparent px-3 py-2 text-xs tracking-widest">
              <option value="new" className="bg-black">NEW</option><option value="contacted" className="bg-black">CONTACTED</option><option value="archived" className="bg-black">ARCHIVED</option>
            </select>
          </div>
          <p className="mt-5 whitespace-pre-wrap text-neutral-300">{i.description}</p>
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
            <div><dt className="label">Preferred date</dt><dd className="mt-1">{i.preferred_date ? formatLong(i.preferred_date) : '—'}</dd></div>
            <div><dt className="label">Placement</dt><dd className="mt-1">{i.placement || '—'}</dd></div>
            <div><dt className="label">Size</dt><dd className="mt-1">{i.size || '—'}</dd></div>
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            {i.reference_path && <button onClick={() => view(i.reference_path!)} className="btn !px-5 !py-3">View reference</button>}
            {i.preferred_date && <button onClick={() => openDate(i.preferred_date!)} className="btn !px-5 !py-3">Open date in calendar</button>}
            <button onClick={() => remove(i)} className="btn !px-5 !py-3 !border-red-500/40 !text-red-400">Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
