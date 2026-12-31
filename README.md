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


## Global Chat
1. Buka Supabase Dashboard → SQL Editor.
2. Jalankan file `supabase/schema-global-chat.sql` satu kali.
3. Deploy ulang seluruh project. Menu **Global Chat** tersedia di bottom navigation.
4. Global Chat membutuhkan pengguna yang sudah login. Pesan dibaca oleh pengguna terautentikasi dan setiap pengguna hanya dapat mengirim pesan atas nama akunnya sendiri.

## Catatan redesign
- Tema Modern menjadi tema default.
- Preferensi tema menggunakan satu key konsisten: `zahrstore-theme`.
- Logo produk memakai `object-fit: contain` agar rasio PNG tetap terjaga.
- Global Chat memuat pesan terbaru secara berkala (polling 5 detik).
