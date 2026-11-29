alter table public.users
    add column if not exists clerk_user_id text;

update public.users
set clerk_user_id = 'legacy-' || id::text
where clerk_user_id is null;

alter table public.users
    alter column clerk_user_id set not null;

create unique index if not exists users_clerk_user_id_idx
    on public.users(clerk_user_id);
