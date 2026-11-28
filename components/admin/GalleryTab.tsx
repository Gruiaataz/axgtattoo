'use client';
import { useCallback, useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { CATEGORIES, type Category, type GalleryImage } from '@/lib/types';
import { galleryUrl } from '@/lib/media';

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export default function GalleryTab({ sb, notify }: { sb: SupabaseClient; notify: (t: 'ok' | 'err', m: string) => void }) {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState<Category>(CATEGORIES[0]);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await sb.from('gallery_images').select('*').order('sort_order').order('created_at', { ascending: false });
    if (error) notify('err', error.message); else setImages(data as GalleryImage[]);
  }, [sb, notify]);
  useEffect(() => { load(); }, [load]);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    const ext = EXT[file.type];
    if (!ext) return notify('err', 'Use JPG, PNG or WEBP.');
    if (file.size > 10 * 1024 * 1024) return notify('err', 'Image must be under 10 MB.');
    setBusy(true);
    const path = `${crypto.randomUUID()}.${ext}`;
    const up = await sb.storage.from('gallery').upload(path, file, { contentType: file.type, cacheControl: '31536000' });
    if (up.error) { notify('err', up.error.message); setBusy(false); return; }
    const ins = await sb.from('gallery_images').insert({ image_path: path, category, title: title.trim() || null });
    if (ins.error) { await sb.storage.from('gallery').remove([path]); notify('err', ins.error.message); }
    else { notify('ok', 'Image added to the gallery'); setFile(null); setTitle(''); (e.target as HTMLFormElement).reset(); await load(); }
    setBusy(false);
  }

  async function remove(g: GalleryImage) {
    if (!confirm('Delete this image?')) return;
    await sb.storage.from('gallery').remove([g.image_path]);
    const { error } = await sb.from('gallery_images').delete().eq('id', g.id);
    if (error) notify('err', error.message); else { notify('ok', 'Image deleted'); load(); }
  }
  async function recat(g: GalleryImage, c: Category) {
    const { error } = await sb.from('gallery_images').update({ category: c }).eq('id', g.id);
    if (error) notify('err', error.message); else load();
  }

  return (
    <div className="space-y-10">
      <form onSubmit={upload} className="panel grid gap-6 p-6 md:grid-cols-4">
        <div className="md:col-span-2"><label className="label" htmlFor="gf">Image (JPG, PNG, WEBP)</label><input id="gf" type="file" accept="image/jpeg,image/png,image/webp" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="field text-sm" /></div>
        <div><label className="label" htmlFor="gc">Category</label><select id="gc" value={category} onChange={(e) => setCategory(e.target.value as Category)} className="field">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label className="label" htmlFor="gt">Title (optional)</label><input id="gt" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} className="field" /></div>
        <div className="md:col-span-4"><button disabled={busy || !file} className="btn btn-solid">{busy ? 'Uploading…' : 'Add to gallery'}</button></div>
      </form>

      {images.length === 0 ? <p className="text-neutral-500">No images yet. The public site shows labeled placeholders until you upload your own work.</p> : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {images.map((g) => (
            <li key={g.id} className="panel p-3">
              <img src={galleryUrl(g.image_path)} alt={g.title || g.category} className="aspect-square w-full object-cover" loading="lazy" />
              <select aria-label="Category" value={g.category} onChange={(e) => recat(g, e.target.value as Category)} className="mt-3 w-full border border-white/15 bg-transparent px-2 py-2 text-xs">
                {CATEGORIES.map((c) => <option key={c} className="bg-black">{c}</option>)}
              </select>
              <button onClick={() => remove(g)} className="mt-2 w-full py-2 text-xs tracking-widest text-red-400 hover:text-red-300">DELETE</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
