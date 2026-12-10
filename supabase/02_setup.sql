-- Run after 01_schema.sql.

-- 1. Create a profile automatically when someone signs in for the first time
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- 2. Private photo bucket and access rules
insert into storage.buckets (id, name, public) values ('inspection-photos','inspection-photos', false) on conflict do nothing;
create policy "read outlet photos" on storage.objects for select
  using (bucket_id = 'inspection-photos' and can_see_outlet(((storage.foldername(name))[1])::uuid));
create policy "upload outlet photos" on storage.objects for insert
  with check (bucket_id = 'inspection-photos' and my_role() in ('admin','supervisor') and can_see_outlet(((storage.foldername(name))[1])::uuid));

-- 3. Starter outlets and inventory items
insert into outlets (name) values ('BAKKEN FRISK WARDHMAN'),('BAKKEN FRISK LAXMI NAGAR'),('BAKKEN FRISK SHIVAJI NAGAR'),('BURGER BAR'),('FILTER 16'),('LA SIESTA'),('BAO SANG'),('THE RIVORA'),('HUBOHO'),('LUSH HOUSE'),('PICCOLO KHARE TOWN'),('PICCOLO MANISH NAGAR'),('INDIAN CANTEEN'),('PHYCH MOMO ABHYANKAR NAGAR'),('PHYCH MOMO DHARAMPETH'),('LUQMA SHANKAR NAGAR'),('LUQMA SADAR'),('MANYVER'),('KATHMANDU MOMO'),('THREE BEANS DHARAMPETH'),('THREE BEANS SADAR'),('AWA CAFE'),('MATRAA CAFE'),('GRAB CAFE'),('SLAPS'),('MARCO'),('STURDS'),('RACHEL WARDHMAN'),('LAYOVER') on conflict do nothing;
insert into inventory_items (name, sort) values ('FLOOR CLEANER',1),('WASHROOM CLEANER',2),('DISHWASH',3),('DEGREASER',4),('HANDWASH',5),('DRAINAGE CLEANER',6),('AIR FRESHENER',7),('GLASS CLEANER',8),('DRY MOP',9),('WET MOP',10),('WET MOP TROLLEY',11),('DRY REFILL',12),('WET REFILL',13),('T-BRUSH',14),('GLASS WIPER',15),('GREEN PADS',16) on conflict do nothing;

-- 4. Make yourself admin AFTER you have signed in once (replace the email)
-- update profiles set role = 'admin' where id = (select id from auth.users where email = 'you@company.com');
