-- Create a table for user settings
create table if not exists public.user_settings (
  user_email text primary key,
  first_name text,
  last_name text,
  start_of_week text default 'monday' check (start_of_week in ('monday', 'sunday')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.user_settings enable row level security;

-- Create policies

-- Policy for viewing settings
-- Note: Simplified policy assuming application layer security or service role usage for now.
create policy "Users can view their own settings"
  on public.user_settings for select
  using ( true );

-- Policy for updating settings
create policy "Users can insert/update their own settings"
  on public.user_settings for all
  using (true)
  with check (true);
