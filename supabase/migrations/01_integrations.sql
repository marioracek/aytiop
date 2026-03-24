-- Create a table to store API tokens for integrations (TickTick, etc.)
create table if not exists integrations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  provider text not null, -- 'ticktick', 'google' (if we decide to store google here too)
  access_token text not null,
  refresh_token text,
  expires_at bigint, -- Timestamp when token expires
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Ensure one provider per user
  unique(user_id, provider)
);

-- RLS Policies (Security)
alter table integrations enable row level security;

create policy "Users can view their own integrations"
  on integrations for select
  using (auth.uid() = user_id);

create policy "Users can insert their own integrations"
  on integrations for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own integrations"
  on integrations for update
  using (auth.uid() = user_id);

create policy "Users can delete their own integrations"
  on integrations for delete
  using (auth.uid() = user_id);
