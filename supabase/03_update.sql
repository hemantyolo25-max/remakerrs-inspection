-- Run once in the Supabase SQL editor, after 01 and 02. Safe to run again.

-- 1. Cafe details shown in the app and on the PDF report
alter table outlets add column if not exists address text;
alter table outlets add column if not exists phone text;
alter table outlets add column if not exists contact_name text;
alter table outlets add column if not exists contact_phone text;
alter table outlets add column if not exists contact_email text;

-- 2. New sign-ups wait for an admin to approve them. Existing people are not affected.
alter table profiles alter column active set default false;
