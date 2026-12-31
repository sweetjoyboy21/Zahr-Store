# ZahrSoft Store

Toko digital multi-page: home, produk, detail, keranjang, login/register, akun, FAQ.

## Stack
- HTML + CSS + Vanilla JS
- Supabase (database + auth)
- Lucide icons
- EdgeOne Pages (hosting gratis)

## Setup Supabase
1. Buat project di https://supabase.com
2. Buka SQL Editor → jalankan isi `supabase/schema.sql`
3. Authentication → Providers → Email: pastikan aktif.
   - Untuk development, bisa matikan “Confirm email”.
   - Untuk production, isi Site URL & Redirect URLs.
4. Project Settings → API → copy Project URL dan anon public key.
5. Edit `js/supabase.js`, ganti `SUPABASE_URL` dan `SUPABASE_ANON_KEY`.

## Jalankan lokal
```bash
python -m http.server 5500
