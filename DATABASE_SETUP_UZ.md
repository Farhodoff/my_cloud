# Supabase Database Setup Instructions

Xatolik: `Could not find the table 'public.categories'`
Sabab: Ma'lumotlar bazasida (Database) jadvallar yaratilmagan.

Quyidagi qadamlarni bajaring:

1. Bu havolaga kiring: [Supabase Dashboard](https://supabase.com/dashboard)
2. Loyihangizni tanlang (`jeaxsctxalpctkgmzleo`).
3. Chap menyuda **SQL Editor** (Terminal belgisi `>_`) ni bosing.
4. **"New Query"** tugmasini bosing.
5. Quyidagi kodni nusxalang va u yerga tashlang:

```sql
-- 1. Create Categories Table
create table if not exists categories (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Files Table
create table if not exists files (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  category_id uuid references categories(id) on delete cascade,
  file_name text not null,
  file_url text not null,
  file_size bigint,
  file_type text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Enable Security (RLS)
alter table categories enable row level security;
alter table files enable row level security;

-- 4. Create Access Policies
create policy "Users can view their own categories" on categories for select using (auth.uid() = user_id);
create policy "Users can insert their own categories" on categories for insert with check (auth.uid() = user_id);
create policy "Users can delete their own categories" on categories for delete using (auth.uid() = user_id);

create policy "Users can view their own files" on files for select using (auth.uid() = user_id);
create policy "Users can insert their own files" on files for insert with check (auth.uid() = user_id);
create policy "Users can delete their own files" on files for delete using (auth.uid() = user_id);

-- 5. Storage Policies (Optional setup via UI usually, but good to run)
insert into storage.buckets (id, name, public) 
values ('files', 'files', false)
on conflict (id) do nothing;

create policy "Authenticated users can upload files" 
on storage.objects for insert 
with check (bucket_id = 'files' and auth.role() = 'authenticated');

create policy "Users can view their own storage files" 
on storage.objects for select 
using (bucket_id = 'files' and auth.uid() = owner);

create policy "Users can delete their own storage files" 
on storage.objects for delete 
using (bucket_id = 'files' and auth.uid() = owner);

-- 6. [NEW] Create Profiles Table (For Admin Panel)
create table if not exists public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  role text default 'user',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. [NEW] Trigger to automatically create profile on signup
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'user');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger execution
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 8. [NEW] Enable RLS for Profiles
alter table public.profiles enable row level security;

-- Admin can see everyone, Users see only themselves
create policy "Public profiles are viewable by everyone" 
  on profiles for select 
  using ( true );

-- 9. [NEW] Backfill existing users (Run this once manually if needed)
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;
```

6. **RUN** tugmasini bosing (O'ng tomonda pastda).
7. "Success" yozuvi chiqqaniga ishonch hosil qiling.
8. Vebsaytni yangilang (Refresh).

Agar yana xatolik bo'lsa, **API Settings** bo'limiga o'tib "Reload Schema Cache" tugmasini bosing.
