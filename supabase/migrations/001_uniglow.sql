-- Run once in a new Supabase project's SQL Editor. All prices are integer KES cents.
begin;
create table public.admin_users (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now());
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.admin_users where user_id=auth.uid()) $$;
revoke all on function public.is_admin() from public,anon;
grant execute on function public.is_admin() to authenticated;
create table public.products (
 id uuid primary key default gen_random_uuid(), sku text unique not null check(length(sku) between 2 and 64),
 slug text unique not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=180),
 name text not null check(length(name) between 2 and 160), brand text not null check(length(brand) between 1 and 80),
 category text not null check(category in ('Skincare','Makeup','Haircare','Fragrance','Body care','Accessories')),
 description text not null check(length(description) between 1 and 2000), size text not null default '' check(length(size)<=80),
 image_url text check(image_url is null or image_url='' or image_url ~ '^https://' or image_url ~ '^/images/'),
 source_url text check(source_url is null or source_url='' or source_url ~ '^https://'),
 price_minor bigint check(price_minor between 1 and 100000000), stock integer not null default 0 check(stock between 0 and 1000000),
 low_stock_threshold integer not null default 5 check(low_stock_threshold between 0 and 1000000),
 active boolean not null default true, featured boolean not null default false,
 updated_at timestamptz not null default clock_timestamp()
);
create table public.store_settings (
 id integer primary key default 1 check(id=1),store_name text not null check(length(store_name) between 2 and 100),
 whatsapp_number text not null check(whatsapp_number ~ '^[1-9][0-9]{7,14}$'),pickup_note text not null default '' check(length(pickup_note)<=500)
);
insert into public.store_settings values(1,'Uniglow Beauty Spot','254797270017','The owner will confirm the collection location and time on WhatsApp.');
create table public.orders (
 id uuid primary key default gen_random_uuid(), request_id uuid unique not null, request_fingerprint text not null,
 order_number text unique not null default ('UG-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 customer_name text not null check(length(customer_name) between 2 and 120),phone text not null default '',
 delivery_method text not null check(delivery_method in ('delivery','pickup')),address text not null default '', notes text not null default '',
 channel text not null check(channel in ('whatsapp','pos')),
 status text not null check(status in ('pending','confirmed','paid','fulfilled','cancelled')),
 paid_at timestamptz, payment_method text check(payment_method in ('cash','mpesa','card','other')),total_minor bigint not null check(total_minor>0),
 items jsonb not null,created_by uuid references auth.users(id)
);
create index orders_created_idx on public.orders(created_at desc);
create index orders_phone_idx on public.orders(phone,created_at desc);
create table public.inventory_movements (
 id bigint generated always as identity primary key,product_id uuid not null references public.products(id),
 order_id uuid references public.orders(id), delta integer not null, reason text not null,
 created_at timestamptz not null default now(),created_by uuid references auth.users(id)
);
create table public.checkout_limits (key text primary key,window_start timestamptz not null,hits integer not null);
alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.store_settings enable row level security;
alter table public.orders enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.checkout_limits enable row level security;
-- Explicit grants: only RPCs can mutate inventory/orders, even for admins.
revoke all on public.admin_users,public.products,public.store_settings,public.orders,public.inventory_movements,public.checkout_limits from anon,authenticated;
grant select on public.products,public.store_settings to anon,authenticated;
grant select on public.admin_users,public.orders,public.inventory_movements to authenticated;
create policy admin_self on public.admin_users for select to authenticated using(user_id=auth.uid());
create policy catalogue_public on public.products for select to anon,authenticated using(active);
create policy catalogue_admin on public.products for select to authenticated using(public.is_admin());
create policy settings_public on public.store_settings for select to anon,authenticated using(true);
create policy orders_admin on public.orders for select to authenticated using(public.is_admin());
create policy movements_admin on public.inventory_movements for select to authenticated using(public.is_admin());

create function public.save_product(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare current_row public.products; result public.products; target_id uuid; new_stock integer;
begin
 if not public.is_admin() then raise exception 'Administrator access required'; end if;
 target_id:=nullif(p->>'id','')::uuid;
 if target_id is null then select id into target_id from public.products where sku=p->>'sku'; end if;
 if target_id is not null then
  select * into current_row from public.products where id=target_id for update;
  if not found then raise exception 'Invalid product'; end if;
  if p ? 'expected_updated_at' and current_row.updated_at <> (p->>'expected_updated_at')::timestamptz then raise exception 'Product was changed by another sale or edit. Reload before saving.'; end if;
 end if;
 new_stock:=(p->>'stock')::integer;
 insert into public.products(id,sku,slug,name,brand,category,description,size,image_url,source_url,price_minor,stock,low_stock_threshold,active,featured)
 values(coalesce(target_id,gen_random_uuid()),p->>'sku',p->>'slug',p->>'name',p->>'brand',p->>'category',p->>'description',coalesce(p->>'size',''),nullif(p->>'image_url',''),nullif(p->>'source_url',''),(p->>'price_minor')::bigint,new_stock,(p->>'low_stock_threshold')::integer,(p->>'active')::boolean,(p->>'featured')::boolean)
 on conflict(id) do update set sku=excluded.sku,slug=excluded.slug,name=excluded.name,brand=excluded.brand,category=excluded.category,description=excluded.description,size=excluded.size,image_url=excluded.image_url,source_url=excluded.source_url,price_minor=excluded.price_minor,stock=excluded.stock,low_stock_threshold=excluded.low_stock_threshold,active=excluded.active,featured=excluded.featured,updated_at=clock_timestamp()
 returning * into result;
 if new_stock<>coalesce(current_row.stock,0) then
 insert into public.inventory_movements(product_id,delta,reason,created_by) values(result.id,new_stock-coalesce(current_row.stock,0),'Stock set by administrator',auth.uid());
 end if;
 return to_jsonb(result);
end $$;

create function public.import_products(p_rows jsonb) returns integer language plpgsql security definer set search_path='' as $$
declare row_data jsonb; total integer:=0;
begin
 if not public.is_admin() then raise exception 'Administrator access required'; end if;
 if jsonb_array_length(p_rows) not between 1 and 200 then raise exception 'Invalid product import size'; end if;
 for row_data in select value from jsonb_array_elements(p_rows) order by value->>'sku' loop
 perform public.save_product(row_data); total:=total+1;
 end loop;
 return total;
end $$;

-- Private helper: called only by controlled entry-point functions.
create function public.make_order(p_request_id uuid,p_customer text,p_phone text,p_delivery text,p_address text,p_notes text,p_items jsonb,p_channel text,p_payment text) returns jsonb language plpgsql security definer set search_path='' as $$
declare existing public.orders; result public.orders; product public.products; line jsonb; snapshot jsonb:='[]'; qty integer; total bigint:=0; fingerprint text;
begin
 if p_request_id is null then raise exception 'Invalid request ID'; end if;
 if p_customer is null or length(p_customer) not between 2 and 120 then raise exception 'Invalid customer name'; end if;
 if p_channel='whatsapp' and (p_phone is null or p_phone !~ '^[1-9][0-9]{7,14}$') then raise exception 'Invalid phone'; end if;
 if p_delivery is null or p_delivery not in ('delivery','pickup') then raise exception 'Invalid delivery method'; end if;
 if length(coalesce(p_address,''))>500 or (p_delivery='delivery' and length(coalesce(p_address,''))<5) then raise exception 'Invalid address'; end if;
 if length(coalesce(p_notes,''))>500 then raise exception 'Invalid notes'; end if;
 if p_channel='pos' and (p_payment is null or p_payment not in ('cash','mpesa','card','other')) then raise exception 'Invalid payment method'; end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' then raise exception 'Cart is empty'; end if;
 if jsonb_array_length(p_items) not between 1 and 50 then raise exception 'Cart is empty or too large'; end if;
 if (select count(distinct value->>'productId') from jsonb_array_elements(p_items))<>jsonb_array_length(p_items) then raise exception 'Duplicate items in cart'; end if;
 fingerprint:=md5(jsonb_build_object('customer',p_customer,'phone',p_phone,'delivery',p_delivery,'address',p_address,'notes',p_notes,'items',p_items,'channel',p_channel,'payment',p_payment)::text);
 perform pg_advisory_xact_lock(hashtextextended(p_request_id::text,0));
 select * into existing from public.orders where request_id=p_request_id;
 if found then
  if existing.request_fingerprint<>fingerprint then raise exception 'Request ID conflict. Start a new order.'; end if;
  return to_jsonb(existing)-'request_fingerprint'-'request_id'-'created_by';
 end if;
 -- Lock every product in deterministic order to avoid overselling and deadlocks.
 perform id from public.products where id in (select (value->>'productId')::uuid from jsonb_array_elements(p_items)) order by id for update;
 for line in select value from jsonb_array_elements(p_items) loop
  if coalesce(line->>'quantity','') !~ '^[0-9]{1,3}$' then raise exception 'Invalid quantity'; end if;
  qty:=(line->>'quantity')::integer;
  if qty not between 1 and 999 then raise exception 'Invalid quantity'; end if;
  select * into product from public.products where id=(line->>'productId')::uuid;
  if not found or not product.active then raise exception 'Unavailable product. Refresh your cart.'; end if;
  if product.price_minor is null then raise exception 'Price is not set for %',product.name; end if;
  if line ? 'expectedPriceMinor' and (line->>'expectedPriceMinor')::bigint is distinct from product.price_minor then raise exception 'Product price changed for %. Refresh before continuing.',product.name; end if;
  if product.stock<qty then raise exception 'Not enough stock for % (available: %)',product.name,product.stock; end if;
  total:=total+product.price_minor*qty;
  snapshot:=snapshot||jsonb_build_array(jsonb_build_object('product_id',product.id,'sku',product.sku,'name',product.name||case when product.size='' then '' else ' · '||product.size end,'quantity',qty,'unit_price_minor',product.price_minor));
 end loop;
 insert into public.orders(request_id,request_fingerprint,customer_name,phone,delivery_method,address,notes,channel,status,payment_method,total_minor,items,created_by,paid_at)
 values(p_request_id,fingerprint,p_customer,p_phone,p_delivery,p_address,p_notes,p_channel,case when p_channel='pos' then 'paid' else 'pending' end,p_payment,total,snapshot,auth.uid(),case when p_channel='pos' then now() else null end) returning * into result;
 if p_channel='pos' then
  for line in select value from jsonb_array_elements(snapshot) loop
   update public.products set stock=stock-(line->>'quantity')::integer,updated_at=clock_timestamp() where id=(line->>'product_id')::uuid;
   insert into public.inventory_movements(product_id,order_id,delta,reason,created_by) values((line->>'product_id')::uuid,result.id,-(line->>'quantity')::integer,'POS sale',auth.uid());
  end loop;
 end if;
 return to_jsonb(result)-'request_fingerprint'-'request_id'-'created_by';
end $$;

create function public.place_online_order(p_request_id uuid,p_customer text,p_phone text,p_delivery text,p_address text,p_notes text,p_items jsonb,p_rate_key text) returns jsonb language plpgsql security definer set search_path='' as $$
declare count_hits integer; window_time timestamptz;
begin
 -- Only the Next.js server's service key can execute this entry point.
 perform pg_advisory_xact_lock(hashtextextended(p_request_id::text,0));
 if not exists(select 1 from public.orders where request_id=p_request_id) then
  if p_rate_key is null or length(p_rate_key)<16 then raise exception 'Invalid request'; end if;
  window_time:=to_timestamp(floor(extract(epoch from now())/600)*600);
  insert into public.checkout_limits(key,window_start,hits) values(p_rate_key,window_time,1)
  on conflict(key) do update set hits=case when checkout_limits.window_start=excluded.window_start then checkout_limits.hits+1 else 1 end,window_start=excluded.window_start returning hits into count_hits;
  if count_hits>20 then raise exception 'Too many orders. Please wait ten minutes or contact us on WhatsApp.'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_phone,1));
  if (select count(*) from public.orders where phone=p_phone and created_at>now()-interval '1 hour' and channel='whatsapp')>=5 or (select count(*) from public.orders where phone=p_phone and status='pending' and channel='whatsapp')>=3 then raise exception 'Too many orders for this phone. Please contact the owner on WhatsApp.'; end if;
  delete from public.checkout_limits where window_start<now()-interval '1 day';
 end if;
 return public.make_order(p_request_id,p_customer,p_phone,p_delivery,p_address,p_notes,p_items,'whatsapp',null);
end $$;

create function public.create_pos_sale(p_request_id uuid,p_customer text,p_items jsonb,p_payment text) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'Administrator access required'; end if;
 return public.make_order(p_request_id,p_customer,'','pickup','','',p_items,'pos',p_payment);
end $$;

create function public.transition_order(p_id uuid,p_status text,p_payment text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare ord public.orders; line jsonb; product public.products;
begin
 if not public.is_admin() then raise exception 'Administrator access required'; end if;
 select * into ord from public.orders where id=p_id for update;
 if not found then raise exception 'Order is not found'; end if;
 if ord.status=p_status then return to_jsonb(ord)-'request_fingerprint'-'request_id'-'created_by'; end if;
 if not ((ord.status='pending' and p_status in ('confirmed','cancelled')) or (ord.status='confirmed' and p_status in ('paid','cancelled')) or (ord.status='paid' and p_status='fulfilled')) then raise exception 'Invalid status transition'; end if;
 if p_status='paid' and (p_payment is null or p_payment not in ('cash','mpesa','card','other')) then raise exception 'Invalid payment method. Choose how payment was received.'; end if;
 if p_status='confirmed' or (p_status='cancelled' and ord.status='confirmed') then
  perform id from public.products where id in (select (value->>'product_id')::uuid from jsonb_array_elements(ord.items)) order by id for update;
  for line in select value from jsonb_array_elements(ord.items) loop
   select * into product from public.products where id=(line->>'product_id')::uuid;
   if p_status='confirmed' then
    if not product.active then raise exception 'Unavailable product: %',product.name; end if;
    if product.stock<(line->>'quantity')::integer then raise exception 'Not enough stock for %',product.name; end if;
    update public.products set stock=stock-(line->>'quantity')::integer,updated_at=clock_timestamp() where id=product.id;
    insert into public.inventory_movements(product_id,order_id,delta,reason,created_by) values(product.id,ord.id,-(line->>'quantity')::integer,'WhatsApp order confirmed',auth.uid());
   else
    update public.products set stock=stock+(line->>'quantity')::integer,updated_at=clock_timestamp() where id=product.id;
    insert into public.inventory_movements(product_id,order_id,delta,reason,created_by) values(product.id,ord.id,(line->>'quantity')::integer,'Confirmed order cancelled',auth.uid());
   end if;
  end loop;
 end if;
 update public.orders set status=p_status,payment_method=case when p_status='paid' then p_payment else payment_method end,paid_at=case when p_status='paid' then now() else paid_at end,updated_at=now() where id=p_id returning * into ord;
 return to_jsonb(ord)-'request_fingerprint'-'request_id'-'created_by';
end $$;

create function public.update_store_settings(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare result public.store_settings;
begin
 if not public.is_admin() then raise exception 'Administrator access required'; end if;
 update public.store_settings set store_name=p->>'store_name',whatsapp_number=p->>'whatsapp_number',pickup_note=p->>'pickup_note' where id=1 returning * into result;
 return to_jsonb(result);
end $$;

create function public.admin_metrics() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'Administrator access required'; end if;
 return jsonb_build_object(
 'revenue_today',coalesce((select sum(total_minor) from public.orders where status in ('paid','fulfilled') and (paid_at at time zone 'Africa/Nairobi')::date=(now() at time zone 'Africa/Nairobi')::date),0),
 'paid_orders',(select count(*) from public.orders where status in ('paid','fulfilled')),
 'pending_orders',(select count(*) from public.orders where status='pending'),
 'low_stock',(select count(*) from public.products where active and stock<=low_stock_threshold),
 'unpriced',(select count(*) from public.products where active and price_minor is null),
 'stock_units',coalesce((select sum(stock) from public.products where active),0));
end $$;
-- Do not leave SECURITY DEFINER functions executable by PUBLIC (Postgres default).
revoke all on function public.save_product(jsonb),public.import_products(jsonb),public.make_order(uuid,text,text,text,text,text,jsonb,text,text),public.place_online_order(uuid,text,text,text,text,text,jsonb,text),public.create_pos_sale(uuid,text,jsonb,text),public.transition_order(uuid,text,text),public.update_store_settings(jsonb),public.admin_metrics() from public,anon,authenticated;
grant execute on function public.save_product(jsonb),public.import_products(jsonb),public.create_pos_sale(uuid,text,jsonb,text),public.transition_order(uuid,text,text),public.update_store_settings(jsonb),public.admin_metrics() to authenticated;
grant execute on function public.place_online_order(uuid,text,text,text,text,text,jsonb,text) to service_role;
commit;
