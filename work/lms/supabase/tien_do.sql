-- Mỗi tài khoản một dòng, giữ toàn bộ tiến độ và bài nháp.
create table public.tien_do (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  du_lieu jsonb not null check (jsonb_typeof(du_lieu) = 'object' and octet_length(du_lieu::text) < 2000000),
  cap_nhat timestamptz not null default now()
);
alter table public.tien_do enable row level security;
revoke all on public.tien_do from anon, authenticated;
grant select, insert, update on public.tien_do to authenticated;
create policy "doc cua minh" on public.tien_do for select to authenticated using ((select auth.uid()) = user_id);
create policy "them cua minh" on public.tien_do for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "sua cua minh" on public.tien_do for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create function public.tien_do_cap_nhat() returns trigger language plpgsql set search_path = '' as
$$ begin new.cap_nhat = now(); return new; end $$;
revoke execute on function public.tien_do_cap_nhat() from public, anon, authenticated;
create trigger tien_do_cap_nhat before update on public.tien_do for each row execute function public.tien_do_cap_nhat();
