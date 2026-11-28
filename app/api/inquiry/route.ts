import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const hits = new Map<string, number[]>();
const MAX_FILE = 8 * 1024 * 1024;
const MIME: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  // Rate limit simplu: 5 cereri / oră / IP
  const ip = (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3_600_000);
  if (recent.length >= 5) return fail('Too many requests. Please try again later.', 429);
  recent.push(now);
  hits.set(ip, recent);

  let form: FormData;
  try { form = await req.formData(); } catch { return fail('Invalid request.'); }

  const get = (k: string) => { const v = form.get(k); return typeof v === 'string' ? v.trim() : ''; };
  if (get('website')) return NextResponse.json({ ok: true }); // honeypot: boții primesc "succes" fals

  const full_name = get('full_name');
  const email = get('email');
  const instagram = get('instagram').replace(/^@/, '');
  const description = get('description');
  const preferred_date = get('preferred_date');
  const placement = get('placement');
  const size = get('size');

  if (full_name.length < 2 || full_name.length > 100) return fail('Please enter your full name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) return fail('Please enter a valid email address.');
  if (instagram && !/^[A-Za-z0-9._]{1,30}$/.test(instagram)) return fail('Instagram username looks invalid.');
  if (description.length < 10 || description.length > 2000) return fail('Please describe your idea (10–2000 characters).');
  if (placement.length > 100 || size.length > 100) return fail('Placement or size is too long.');
  if (preferred_date) {
    const okFormat = /^2027-\d{2}-\d{2}$/.test(preferred_date) &&
      new Date(preferred_date + 'T00:00:00Z').toISOString().slice(0, 10) === preferred_date;
    if (!okFormat) return fail('Invalid date.');
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return fail('Booking is temporarily unavailable.', 503);
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

  // Data trebuie să fie în continuare AVAILABLE (verificare pe server)
  if (preferred_date) {
    const { data } = await admin.from('availability_public').select('status').eq('date', preferred_date).maybeSingle();
    if (!data || data.status !== 'available') return fail('That date is no longer available. Please choose another one.');
  }

  let reference_path: string | null = null;
  const file = form.get('reference');
  if (file instanceof File && file.size > 0) {
    const ext = MIME[file.type];
    if (!ext) return fail('Reference image must be JPG, PNG or WEBP.');
    if (file.size > MAX_FILE) return fail('Reference image must be under 8 MB.');
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await admin.storage.from('references').upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type });
    if (error) return fail('Could not upload the reference image.', 500);
    reference_path = path;
  }

  const { error } = await admin.from('inquiries').insert({
    full_name, email, instagram: instagram || null, description,
    preferred_date: preferred_date || null, placement: placement || null, size: size || null, reference_path,
  });
  if (error) {
    if (reference_path) await admin.storage.from('references').remove([reference_path]);
    return fail('Could not save your request. Please try again.', 500);
  }
  // NU modifică disponibilitatea: doar adminul poate confirma o programare.
  return NextResponse.json({ ok: true });
}
