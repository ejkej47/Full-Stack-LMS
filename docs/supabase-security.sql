-- Dozvole u bazi. Pokrenuti u Supabase SQL Editoru, tek kada je novi kod sajta objavljen:
-- stara verzija čita lessons.path direktno i posle ove skripte ne bi prikazivala lekcije.
-- Skripta ne menja i ne briše podatke. Može da se pokrene više puta.
-- Zamenjuje SVE postojeće politike na tabelama navedenim u petlji.
begin;

do $$
declare
  t text;
  p record;
begin
  foreach t in array array['profiles', 'enrollments', 'user_module_access', 'transactions'] loop
    execute format('alter table public.%I enable row level security', t);
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;

-- Korisnik vidi samo svoje redove. Pristup i uplate upisuje samo server.
create policy "own profile read" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own enrollments read" on public.enrollments for select to authenticated using (user_id = (select auth.uid()));
create policy "own module access read" on public.user_module_access for select to authenticated using (user_id = (select auth.uid()));
create policy "own transactions read" on public.transactions for select to authenticated using (user_id = (select auth.uid()));

-- Na profilu korisnik menja samo ime.
create policy "own profile update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
grant update (full_name, updated_at) on public.profiles to authenticated;

-- Video i tekst lekcije čita samo server, posle provere pristupa.
revoke all on public.lessons from public, anon, authenticated;
grant select (id, module_id, course_id, title, slug, lesson_order, content_type, is_free)
  on public.lessons to anon, authenticated;

commit;
