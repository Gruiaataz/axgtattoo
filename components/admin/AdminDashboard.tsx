'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, LogOut } from 'lucide-react';
import MonthGrid, { Legend } from '@/components/MonthGrid';
import DatePanel, { type Payload } from './DatePanel';
import InquiriesTab from './InquiriesTab';
import GalleryTab from './GalleryTab';
import { getSupabase } from '@/lib/supabase/client';
import { MONTH_NAMES, YEAR, formatLong, todayIso } from '@/lib/calendar';
import type { AvailabilityRow, Inquiry } from '@/lib/types';
import { cn } from '@/lib/utils';

type Tab = 'calendar' | 'inquiries' | 'gallery';

export default function AdminDashboard() {
  const sb = useMemo(() => getSupabase(), []);
  const router = useRouter();
  const [rows, setRows] = useState<Record<string, AvailabilityRow>>({});
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<Tab>('calendar');
  const [view, setView] = useState<'month' | 'year'>('month');
  const [month, setMonth] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = useCallback((type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadAvailability = useCallback(async () => {
    if (!sb) return;
    const { data, error } = await sb.from('availability').select('*').gte('date', `${YEAR}-01-01`).lte('date', `${YEAR}-12-31`).limit(1000);
    if (error) { notify('err', `Could not load calendar: ${error.message}`); return; }
    const map: Record<string, AvailabilityRow> = {};
    (data as AvailabilityRow[]).forEach((r) => { map[r.date] = r; });
    setRows(map);
  }, [sb, notify]);

  const loadInquiries = useCallback(async () => {
    if (!sb) return;
    const { data, error } = await sb.from('inquiries').select('*').order('created_at', { ascending: false }).limit(500);
    if (error) { notify('err', `Could not load inquiries: ${error.message}`); return; }
    setInquiries(data as Inquiry[]);
  }, [sb, notify]);

  useEffect(() => {
    if (!sb) { setLoading(false); return; }
    Promise.all([loadAvailability(), loadInquiries()]).finally(() => setLoading(false));
    const ch = sb.channel('admin-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'availability' }, () => loadAvailability())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inquiries' }, () => loadInquiries())
      .subscribe();
    return () => { sb.removeChannel(ch); };
  }, [sb, loadAvailability, loadInquiries]);

  async function save(date: string, p: Payload) {
    if (!sb) return;
    setSaving(true);
    const { error } = await sb.from('availability').upsert({
      date, status: p.status, client_name: p.client_name.trim() || null,
      appointment_time: p.appointment_time.trim() || null, notes: p.notes.trim() || null,
    }, { onConflict: 'date' });
    if (error) { notify('err', `Save failed: ${error.message}`); setSaving(false); return; }
    await loadAvailability(); // recitim din baza de date: confirmă persistența
    setSaving(false);
    notify('ok', `${formatLong(date)} saved as ${p.status.toUpperCase()}`);
  }

  async function clear(date: string) {
    if (!sb) return;
    setSaving(true);
    const { error } = await sb.from('availability').delete().eq('date', date);
    if (error) { notify('err', `Clear failed: ${error.message}`); setSaving(false); return; }
    await loadAvailability();
    setSaving(false);
    notify('ok', `${formatLong(date)} cleared`);
  }

  async function signOut() { await sb?.auth.signOut(); router.replace('/admin/login'); router.refresh(); }

  const list = Object.values(rows);
  const count = (s: string) => list.filter((r) => r.status === s).length;
  const today = todayIso();
  const upcoming = list.filter((r) => r.status === 'booked' && r.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
  const stats = [
    { label: 'Available dates', value: count('available'), dot: 'bg-emerald-500' },
    { label: 'Occupied dates', value: count('booked'), dot: 'bg-red-600' },
    { label: 'Unavailable dates', value: count('unavailable'), dot: 'bg-neutral-500' },
    { label: 'Booking inquiries', value: inquiries.length, dot: 'bg-white' },
  ];
  const openDate = (d: string) => { setTab('calendar'); setView('month'); setMonth(Number(d.slice(5, 7)) - 1); setSelected(d); };

  if (!sb) return <p className="p-10 text-neutral-400">Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.</p>;

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <h1 className="font-display text-2xl uppercase tracking-[0.12em] sm:text-4xl">Alex Gruia — Admin Panel</h1>
        <button onClick={signOut} className="flex items-center gap-2 text-xs tracking-[0.2em] text-neutral-400 hover:text-white"><LogOut size={16} /> SIGN OUT</button>
      </header>

      <section className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-5" aria-label="Statistics">
        {stats.map((s) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="panel p-5">
            <p className="flex items-center gap-2 text-xs text-neutral-400"><span className={cn('h-2 w-2 rounded-full', s.dot)} />{s.label}</p>
            <p className="mt-3 font-display text-5xl tabular-nums">{loading ? '–' : s.value}</p>
          </motion.div>
        ))}
        <div className="panel col-span-2 p-5 lg:col-span-1">
          <p className="text-xs text-neutral-400">Upcoming appointments</p>
          {upcoming.length === 0 ? <p className="mt-3 text-sm text-neutral-600">None yet</p> : (
            <ul className="mt-3 space-y-1.5 text-xs">
              {upcoming.map((u) => (
                <li key={u.date}><button onClick={() => openDate(u.date)} className="text-left text-neutral-300 hover:text-white">
                  {new Date(u.date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })}
                  {u.appointment_time && ` · ${u.appointment_time}`}{u.client_name && ` · ${u.client_name}`}
                </button></li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <nav className="mt-10 flex gap-6 border-b border-white/10" aria-label="Sections">
        {([['calendar', `Calendar ${YEAR}`], ['inquiries', `Inquiries (${inquiries.filter((i) => i.status === 'new').length} new)`], ['gallery', 'Gallery']] as [Tab, string][]).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} aria-current={tab === k}
            className={cn('-mb-px border-b-2 pb-3 text-xs tracking-[0.18em] transition', tab === k ? 'border-white text-white' : 'border-transparent text-neutral-500 hover:text-white')}>
            {label.toUpperCase()}
          </button>
        ))}
      </nav>

      <div className="mt-8">
        {tab === 'calendar' && (
          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              {view === 'month' ? (
                <div className="flex items-center gap-4">
                  <button aria-label="Previous month" disabled={month === 0} onClick={() => setMonth(month - 1)} className="p-2 disabled:opacity-20"><ChevronLeft /></button>
                  <h2 className="min-w-[11rem] text-center font-display text-3xl uppercase">{MONTH_NAMES[month]} {YEAR}</h2>
                  <button aria-label="Next month" disabled={month === 11} onClick={() => setMonth(month + 1)} className="p-2 disabled:opacity-20"><ChevronRight /></button>
                </div>
              ) : <h2 className="font-display text-3xl uppercase">All of {YEAR}</h2>}
              <div className="flex border border-white/15 text-xs tracking-widest">
                {(['month', 'year'] as const).map((v) => (
                  <button key={v} onClick={() => setView(v)} className={cn('px-4 py-2', view === v ? 'bg-white text-ink' : 'text-neutral-400 hover:text-white')}>{v.toUpperCase()}</button>
                ))}
              </div>
            </div>
            <div className="mb-6"><Legend /></div>

            {view === 'month' ? (
              <div className="mx-auto max-w-3xl">
                <MonthGrid year={YEAR} month={month} statusOf={(d) => rows[d]?.status} selected={selected} onSelect={setSelected} />
              </div>
            ) : (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {MONTH_NAMES.map((n, m) => (
                  <div key={n}>
                    <button onClick={() => { setMonth(m); setView('month'); }} className="mb-2 font-display text-xl uppercase hover:underline">{n}</button>
                    <MonthGrid compact year={YEAR} month={m} statusOf={(d) => rows[d]?.status} selected={selected} onSelect={setSelected} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {tab === 'inquiries' && <InquiriesTab sb={sb} inquiries={inquiries} reload={loadInquiries} openDate={openDate} notify={notify} />}
        {tab === 'gallery' && <GalleryTab sb={sb} notify={notify} />}
      </div>

      <AnimatePresence>
        {selected && tab === 'calendar' && (
          <DatePanel key={selected} date={selected} row={rows[selected]} saving={saving}
            onSave={(p) => save(selected, p)} onClear={() => clear(selected)} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className={cn('fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 px-6 py-3 text-sm shadow-xl', toast.type === 'ok' ? 'bg-emerald-500 text-black' : 'bg-red-600 text-white')}>
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
