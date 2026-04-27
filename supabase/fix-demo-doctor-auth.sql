create extension if not exists "pgcrypto";

update auth.users
set
  encrypted_password = crypt('123456789', gen_salt('bf')),
  email_confirmed_at = coalesce(email_confirmed_at, now()),
  confirmation_token = '',
  recovery_token = '',
  email_change_token_new = '',
  email_change = '',
  aud = 'authenticated',
  role = 'authenticated',
  raw_app_meta_data = '{"provider":"email","providers":["email"]}'::jsonb,
  updated_at = now()
where email in (
  'ahmed.hassan@medicoo.eg',
  'mariam.elmasry@medicoo.eg',
  'karim.fouad@medicoo.eg',
  'nourhan.salem@medicoo.eg',
  'omar.abdelrahman@medicoo.eg',
  'salma.mansour@medicoo.eg',
  'youssef.nabil@medicoo.eg',
  'farida.tarek@medicoo.eg'
);
