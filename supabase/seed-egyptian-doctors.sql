create extension if not exists "pgcrypto";

insert into auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
values
  ('11111111-1111-4111-8111-111111111111', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ahmed.hassan@medicoo.eg', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Ahmed Hassan","role":"doctor","phone":"+201001112233"}', now(), now()),
  ('22222222-2222-4222-8222-222222222222', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mariam.elmasry@medicoo.eg', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Mariam El-Masry","role":"doctor","phone":"+201012223344"}', now(), now()),
  ('33333333-3333-4333-8333-333333333333', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'karim.fouad@medicoo.eg', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Karim Fouad","role":"doctor","phone":"+201023334455"}', now(), now()),
  ('44444444-4444-4444-8444-444444444444', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'nourhan.salem@medicoo.eg', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Nourhan Salem","role":"doctor","phone":"+201034445566"}', now(), now()),
  ('55555555-5555-4555-8555-555555555555', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'omar.abdelrahman@medicoo.eg', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Omar Abdelrahman","role":"doctor","phone":"+201045556677"}', now(), now()),
  ('66666666-6666-4666-8666-666666666666', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'salma.mansour@medicoo.eg', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Salma Mansour","role":"doctor","phone":"+201056667788"}', now(), now()),
  ('77777777-7777-4777-8777-777777777777', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'youssef.nabil@medicoo.eg', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Youssef Nabil","role":"doctor","phone":"+201067778899"}', now(), now()),
  ('88888888-8888-4888-8888-888888888888', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'farida.tarek@medicoo.eg', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Farida Tarek","role":"doctor","phone":"+201078889900"}', now(), now())
on conflict (id) do nothing;

insert into public.users (id, full_name, email, role, phone, avatar_url)
values
  ('11111111-1111-4111-8111-111111111111', 'Ahmed Hassan', 'ahmed.hassan@medicoo.eg', 'doctor', '+201001112233', 'https://api.dicebear.com/9.x/initials/svg?seed=Ahmed%20Hassan'),
  ('22222222-2222-4222-8222-222222222222', 'Mariam El-Masry', 'mariam.elmasry@medicoo.eg', 'doctor', '+201012223344', 'https://api.dicebear.com/9.x/initials/svg?seed=Mariam%20El-Masry'),
  ('33333333-3333-4333-8333-333333333333', 'Karim Fouad', 'karim.fouad@medicoo.eg', 'doctor', '+201023334455', 'https://api.dicebear.com/9.x/initials/svg?seed=Karim%20Fouad'),
  ('44444444-4444-4444-8444-444444444444', 'Nourhan Salem', 'nourhan.salem@medicoo.eg', 'doctor', '+201034445566', 'https://api.dicebear.com/9.x/initials/svg?seed=Nourhan%20Salem'),
  ('55555555-5555-4555-8555-555555555555', 'Omar Abdelrahman', 'omar.abdelrahman@medicoo.eg', 'doctor', '+201045556677', 'https://api.dicebear.com/9.x/initials/svg?seed=Omar%20Abdelrahman'),
  ('66666666-6666-4666-8666-666666666666', 'Salma Mansour', 'salma.mansour@medicoo.eg', 'doctor', '+201056667788', 'https://api.dicebear.com/9.x/initials/svg?seed=Salma%20Mansour'),
  ('77777777-7777-4777-8777-777777777777', 'Youssef Nabil', 'youssef.nabil@medicoo.eg', 'doctor', '+201067778899', 'https://api.dicebear.com/9.x/initials/svg?seed=Youssef%20Nabil'),
  ('88888888-8888-4888-8888-888888888888', 'Farida Tarek', 'farida.tarek@medicoo.eg', 'doctor', '+201078889900', 'https://api.dicebear.com/9.x/initials/svg?seed=Farida%20Tarek')
on conflict (id) do update set
  full_name = excluded.full_name,
  email = excluded.email,
  role = excluded.role,
  phone = excluded.phone,
  avatar_url = excluded.avatar_url;

insert into public.doctors (
  id,
  user_id,
  specialty,
  bio,
  location,
  price,
  available_days,
  available_times,
  rating,
  total_reviews
)
values
  ('a1111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'Cardiology', 'Consultant cardiologist trained at Kasr Al Ainy, focused on hypertension, ECG review, and preventive heart care for Egyptian families.', 'New Cairo, Cairo', 650, array['Saturday','Monday','Wednesday'], array['10:00','11:30','14:00','18:00'], 4.9, 128),
  ('a2222222-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', 'Dermatology', 'Dermatology specialist in acne, eczema, hair loss, and laser follow-up, with clinic experience in Heliopolis and Nasr City.', 'Heliopolis, Cairo', 500, array['Sunday','Tuesday','Thursday'], array['12:00','13:30','17:00','20:00'], 4.8, 96),
  ('a3333333-3333-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', 'Pediatrics', 'Pediatrician supporting newborn checks, nutrition plans, school-age infections, and vaccination follow-up for children in Giza.', 'Dokki, Giza', 420, array['Saturday','Tuesday','Wednesday'], array['09:00','10:30','16:00','19:00'], 4.7, 142),
  ('a4444444-4444-4444-8444-444444444444', '44444444-4444-4444-8444-444444444444', 'Dentistry', 'Cosmetic and family dentist offering fillings, whitening, scaling, and smile design consultations with a calm patient-first approach.', 'Gleem, Alexandria', 450, array['Sunday','Monday','Thursday'], array['11:00','15:00','18:30','21:00'], 4.9, 87),
  ('a5555555-5555-4555-8555-555555555555', '55555555-5555-4555-8555-555555555555', 'Orthopedics', 'Orthopedic consultant for sports injuries, knee pain, back pain, and post-fracture rehabilitation, serving clinics across Sheikh Zayed.', 'Sheikh Zayed, Giza', 700, array['Monday','Wednesday','Friday'], array['13:00','15:30','18:00','20:00'], 4.6, 74),
  ('a6666666-6666-4666-8666-666666666666', '66666666-6666-4666-8666-666666666666', 'Neurology', 'Neurologist experienced in migraine, vertigo, neuropathy, and seizure follow-up, with patient education in clear Egyptian Arabic.', 'Mansoura, Dakahlia', 550, array['Saturday','Monday','Thursday'], array['10:00','12:00','17:00','19:30'], 4.8, 103),
  ('a7777777-7777-4777-8777-777777777777', '77777777-7777-4777-8777-777777777777', 'Psychiatry', 'Psychiatrist providing confidential care for anxiety, depression, stress, sleep concerns, and young adult mental health.', 'Maadi, Cairo', 800, array['Sunday','Tuesday','Wednesday'], array['14:00','16:00','18:00','20:30'], 4.9, 119),
  ('a8888888-8888-4888-8888-888888888888', '88888888-8888-4888-8888-888888888888', 'Obstetrics and Gynecology', 'OB-GYN specialist for pregnancy follow-up, menstrual concerns, PCOS, contraception counseling, and ultrasound referrals.', 'Sidi Gaber, Alexandria', 600, array['Saturday','Monday','Thursday'], array['09:30','12:30','17:30','19:30'], 4.7, 91)
on conflict (id) do update set
  specialty = excluded.specialty,
  bio = excluded.bio,
  location = excluded.location,
  price = excluded.price,
  available_days = excluded.available_days,
  available_times = excluded.available_times,
  rating = excluded.rating,
  total_reviews = excluded.total_reviews;
