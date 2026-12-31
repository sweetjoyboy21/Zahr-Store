-- =========================================================
-- ZahrSoft Store — schema
-- =========================================================

create table if not exists products (
  id text primary key,
  name text not null,
  category text not null,
  image text not null,
  emoji text default '📦',
  color text default '#FFE14D',
  banner_color text,
  description text,
  long_description text,
  badge text,
  rating numeric(2,1) default 5.0,
  sold int default 0,
  is_active boolean default true,
  sort_order int default 99,
  created_at timestamptz default now()
);

create table if not exists product_plans (
  id bigint generated always as identity primary key,
  product_id text not null references products(id) on delete cascade,
  name text not null,
  price int not null default 0,
  old_price int,
  specs text,
  stock int default 999,
  is_active boolean default true,
  sort_order int default 99
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text,
  plan_id bigint,
  product_name text,
  plan_name text,
  price int,
  quantity int default 1,
  total int,
  status text default 'pending',
  notes text,
  created_at timestamptz default now()
);

-- =========================================================
-- RLS
-- =========================================================
alter table products enable row level security;
alter table product_plans enable row level security;
alter table orders enable row level security;

drop policy if exists "public read products" on products;
create policy "public read products"
on products for select
using (true);

drop policy if exists "public read plans" on product_plans;
create policy "public read plans"
on product_plans for select
using (true);

drop policy if exists "user insert own orders" on orders;
create policy "user insert own orders"
on orders for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "user read own orders" on orders;
create policy "user read own orders"
on orders for select to authenticated
using (auth.uid() = user_id);

-- =========================================================
-- SEED PRODUCTS
-- =========================================================
insert into products
(id, name, category, image, emoji, color, banner_color, description, long_description, badge, rating, sold, is_active, sort_order)
values
('syam','SYAM','panel','assets/products/syam.png','⚡','#FFE14D','linear-gradient(135deg,#FFE14D,#FF8A3D)',
 'Panel SYAM dengan beberapa pilihan durasi.',
 'Panel SYAM untuk kebutuhan hosting/Panel. Pilih durasi sesuai kebutuhan. Aktivasi cepat setelah pembayaran.',
 'TERLARIS',4.9,128,true,1),

('vps-do','VPS DO','vps','assets/products/vpsdo.png','🖥️','#5BE7E0','linear-gradient(135deg,#5BE7E0,#B79CFF)',
 'VPS DigitalOcean, pilih spesifikasi sesuai kebutuhan.',
 'VPS DigitalOcean dengan resource jelas. Cocok untuk panel, bot, atau project pribadi.',
 '',4.8,94,true,2),

('vps-linode','VPS LINODE','vps','assets/products/vpslinode.png','☁️','#B79CFF','linear-gradient(135deg,#B79CFF,#FF6BA9)',
 'VPS Linode, pilih spesifikasi sesuai kebutuhan.',
 'VPS Linode dengan harga lebih hemat. Cocok untuk kebutuhan ringan sampai menengah.',
 '',4.8,88,true,3),

('domain-cloudflare','Domain Cloudflare','domain','assets/products/domaincloudflare.png','🌐','#5BE7E0','linear-gradient(135deg,#5BE7E0,#C6FF4D)',
 'Domain Cloudflare: MY.ID, BIZ.ID, WEB.ID.',
 'Daftarkan domain Cloudflare pilihan kamu. Proses cepat, langsung aktif.',
 '',4.9,112,true,4),

('apk-qris','APK QRIS No KTP','apk','assets/products/qrisnoktp.png','📱','#C6FF4D','linear-gradient(135deg,#C6FF4D,#5BE7E0)',
 'APK QRIS tanpa KTP.',
 'APK QRIS No KTP siap pakai. File dikirim setelah checkout.',
 'MURAH',4.7,76,true,5),

('apk-jb','APK Kebutuhan JB','apk','assets/products/kebutuhanjb.png','🧰','#FF8A3D','linear-gradient(135deg,#FF8A3D,#FFE14D)',
 'Kumpulan APK kebutuhan JB.',
 'APK Kebutuhan JB dalam satu paket. Cocok untuk kebutuhan instalasi harian.',
 '',4.7,65,true,6),

('bot-wa','Script Bot WA 100+ Fitur','bot','assets/products/bot100.png','🤖','#FF6BA9','linear-gradient(135deg,#FF6BA9,#B79CFF)',
 'Script bot WhatsApp dengan 100+ fitur.',
 'Script Bot WA 100+ Fitur, siap pasang. Dilengkapi panduan singkat pemakaian.',
 'POPULER',4.9,118,true,7),

('panel-unlimited','Panel Unlimited Pterodactyl','panel','assets/products/panelunli.png','🎛️','#B79CFF','linear-gradient(135deg,#B79CFF,#5BE7E0)',
 'Panel Unlimited Pterodactyl.',
 'Panel Pterodactyl unlimited, cocok untuk reseller atau komunitas.',
 '',4.8,102,true,8),

('jasa-install','Jasa Install Panel & Wings','jasa','assets/products/instal.png','🛠️','#FFE14D','linear-gradient(135deg,#FFE14D,#C6FF4D)',
 'Jasa install Panel dan Wings Pterodactyl.',
 'Kami bantu install Panel dan/atau Wings Pterodactyl. Pilih paket sesuai kebutuhan.',
 '',4.9,54,true,9),

('nokos-wa','Nokos WhatsApp','nokos','assets/products/nokos.png','📞','#C6FF4D','linear-gradient(135deg,#C6FF4D,#FFE14D)',
 'Nomor kosong WhatsApp.',
 'Nokos WhatsApp siap pakai. Cocok untuk verifikasi dan kebutuhan lain.',
 '',4.8,91,true,10),

('vps-legal','VPS LEGAL','vps','assets/products/vpslegal.png','🛡️','#FF6BA9','linear-gradient(135deg,#FF6BA9,#FF8A3D)',
 'VPS legal. Saat ini stok habis.',
 'VPS LEGAL sedang out of stock. Silakan cek kembali nanti.',
 'OUT OF STOCK',0,0,false,11)
on conflict (id) do nothing;

-- =========================================================
-- SEED PLANS
-- =========================================================
insert into product_plans (product_id, name, price, old_price, specs, stock, is_active, sort_order)
values
-- SYAM
('syam','1 Day',45,null,null,999,true,1),
('syam','7 Day',12000,20000,null,999,true,2),
('syam','30 Day',30000,50000,null,999,true,3),
('syam','Permanen',50000,70000,null,999,true,4),

-- VPS DO
('vps-do','8GB RAM / 4 Core / 160GB',10000,null,'8GB RAM · 4 Core · 160GB Storage',999,true,1),
('vps-do','16GB RAM / 2 Core / 50GB',15000,null,'16GB RAM · 2 Core · 50GB Storage',999,true,2),

-- VPS LINODE
('vps-linode','8GB RAM / 4 Core / 160GB',8000,null,'8GB RAM · 4 Core · 160GB Storage',999,true,1),
('vps-linode','16GB RAM / 2 Core / 50GB',12000,null,'16GB RAM · 2 Core · 50GB Storage',999,true,2),

-- Domain Cloudflare
('domain-cloudflare','MY.ID',12000,null,null,999,true,1),
('domain-cloudflare','BIZ.ID',10000,null,null,999,true,2),
('domain-cloudflare','WEB.ID',10000,null,null,999,true,3),

-- APK QRIS
('apk-qris','Standar',2000,null,null,999,true,1),

-- APK JB
('apk-jb','Standar',2000,null,null,999,true,1),

-- Bot WA
('bot-wa','Standar',15000,null,null,999,true,1),

-- Panel Unlimited
('panel-unlimited','Standar',10000,null,null,999,true,1),

-- Jasa Install
('jasa-install','Panel',3000,null,'Install Panel Pterodactyl',999,true,1),
('jasa-install','Wings',3000,null,'Install Wings',999,true,2),
('jasa-install','Panel & Wings',5000,null,'Install Panel + Wings',999,true,3),

-- Nokos WA
('nokos-wa','Standar',15000,null,null,999,true,1),

-- VPS Legal (out of stock)
('vps-legal','Standar',0,null,'Stok habis',0,false,1);
