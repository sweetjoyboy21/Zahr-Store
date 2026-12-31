-- =========================================================
-- Zahr Store — Schema v3 (fix owner, harga SYAM, logo kolom)
-- =========================================================

-- 1) Buat profil untuk semua auth.users yang belum punya
--    (termasuk akun lama sebelum trigger ada)
insert into public.profiles (id, user_code, username, display_name, role, verified)
select
  u.id,
  '#' || upper(substr(md5(u.id::text || clock_timestamp()::text), 1, 8)),
  coalesce(nullif(split_part(u.email, '@', 1), ''), 'user'),
  coalesce(nullif(split_part(u.email, '@', 1), ''), 'User'),
  case when lower(u.email) = 'asussilverbrave999@gmail.com' then 'owner' else 'buyer' end,
  case when lower(u.email) = 'asussilverbrave999@gmail.com' then true else false end
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict (id) do nothing;

-- 2) Pastikan owner punya role & centang
update public.profiles
set role = 'owner', verified = true
where id in (select id from auth.users where lower(email) = 'asussilverbrave999@gmail.com');

-- 3) Fix harga SYAM 1 Day: 45 -> Rp 5.000
update public.product_plans
set price = 5000
where product_id = 'syam' and name = '1 Day';

-- 4) Kolom logo (opsional, kalau mau logo beda dengan banner)
alter table public.products add column if not exists logo text;

-- 5) Grants
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.product_plans to anon, authenticated;
grant insert, update, delete on public.product_plans to authenticated;

notify pgrst, 'reload schema';
