# Alex Gruia Tattoo Artist — site public + panou admin

Next.js 14 · TypeScript · Tailwind · GSAP · Lenis · Framer Motion · Supabase

- `/`      → site public (portofoliu, calendar de disponibilitate 2027, formular de programare)
- `/admin` → panou privat (login obligatoriu): calendar 2027, cereri, galerie

## 1. Configurare Supabase (o singură dată)

1. Creează un proiect pe https://supabase.com
2. **SQL Editor** → lipește tot conținutul din `supabase/schema.sql` → Run.
   (creează tabelele, politicile RLS, bucket-urile de storage și realtime)
3. **Authentication → Users → Add user**: creează contul tău de admin (email + parolă).
4. În SQL Editor rulează (cu emailul tău):
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'EMAILUL_TAU@exemplu.com';
   ```
5. **Authentication → Providers → Email**: dezactivează „Allow new users to sign up”.
6. **Project Settings → API**: copiază `Project URL`, `anon public key` și `service_role key`.

## 2. Variabile de mediu

| Variabilă | Unde o iei |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key (SECRET, doar server) |
| `NEXT_PUBLIC_SITE_URL` | URL-ul site-ului pe Render |

Variabilele `NEXT_PUBLIC_*` trebuie setate ÎNAINTE de build (se „coc” în aplicație la build).

## 3. Rulare locală

```bash
cp .env.example .env.local   # completează valorile
npm install
npm run dev                  # http://localhost:3000
```

## 4. Deploy pe Render

Render face deploy din Git, deci:
1. Dezarhivează proiectul și urcă-l într-un repo GitHub (privat e ok).
2. Render → **New → Web Service** → alege repo-ul.
   - Runtime: Node
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Environment: adaugă cele 4 variabile + `NODE_VERSION=20`
   (sau **New → Blueprint** și Render citește `render.yaml`)
3. Deploy. Admin: `https://site-ul-tau.onrender.com/admin`

Notă: pe planul Free, Render „adoarme” serviciul după inactivitate (prima încărcare durează ~30–60 s).

## 5. Imagini

- **Galerie**: `/admin` → tab Gallery → upload + categorie. Până încarci lucrări reale, se afișează placeholdere marcate „PLACEHOLDER”.
- **Hero / About**: pune pozele în `public/images/` și schimbă `HERO_IMAGE` / `ABOUT_IMAGE` în `lib/site.ts`.

## Cum funcționează sincronizarea

- Adminul salvează în tabelul privat `availability` (cu nume client și note).
- Un trigger copiază doar `date + status` în `availability_public` — singurul lucru pe care îl vede site-ul public.
- Site-ul public se actualizează în timp real (Supabase Realtime) și la refresh.
- Formularul trimite la `/api/inquiry` (validare pe server, verifică din nou că data e AVAILABLE, rate-limit, honeypot). Cererea NU schimbă statusul datei; doar adminul confirmă (BOOKED).
