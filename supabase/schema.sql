-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create categories table
create table categories (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create files table
create table files (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  category_id uuid references categories(id) on delete cascade,
  file_name text not null,
  file_url text not null,
  file_size bigint,
  file_type text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table categories enable row level security;
alter table files enable row level security;

-- Policies for Categories
create policy "Users can view their own categories"
  on categories for select
  using (auth.uid() = user_id);

create policy "Users can insert their own categories"
  on categories for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own categories"
  on categories for delete
  using (auth.uid() = user_id);

-- Policies for Files
create policy "Users can view their own files"
  on files for select
  using (auth.uid() = user_id);

create policy "Users can insert their own files"
  on files for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own files"
  on files for delete
  using (auth.uid() = user_id);

-- Storage bucket 'files' must be created in the Storage section of Supabase.
-- Policy for Storage (if you were doing it via SQL, but usually done in UI):
-- insert into storage.buckets (id, name, public) values ('files', 'files', false);
-- create policy "Authenticated users can upload files" on storage.objects for insert with check (bucket_id = 'files' and auth.role() = 'authenticated');
-- create policy "Users can view their own storage files" on storage.objects for select using (bucket_id = 'files' and auth.uid() = owner);
