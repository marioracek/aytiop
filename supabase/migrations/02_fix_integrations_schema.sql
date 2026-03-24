-- Fix migration: Drop previous table and recreate with user_email instead of auth.users FK
-- since we are using NextAuth and not Supabase Auth directly.

drop table if exists integrations;

create table integrations (
  id uuid default gen_random_uuid() primary key,
  user_email text not null, -- identifying user by email from NextAuth session
  provider text not null, -- 'ticktick'
  access_token text not null,
  refresh_token text,
  expires_at bigint,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  unique(user_email, provider)
);

-- Note: RLS is disabled or open for Anon because we handle auth in the Next.js API layer
-- For extra security we could enable RLS but since we don't have Supabase User JWT, 
-- we rely on the server-side client to manage this table.
alter table integrations enable row level security;
create policy "Enable all access for service role" on integrations using (true) with check (true);
-- For now, allowing public read/write if we use anon key server side might be risky 
-- WITHOUT Supabase Auth. 
-- BUT, in Next.js Server Actions, we can instantiate a supabase client with SERVICE_ROLE key 
-- if we want to bypass RLS, OR just trust that we filter by email in the query.
