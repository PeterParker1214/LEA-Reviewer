-- Run the whole file in Supabase > SQL Editor. Safe to run twice.
alter table public.profiles add column if not exists pinned_badge text;

-- One pinned badge per person: their own pick ("!" in pinned_badge), else the newest one earned.
-- Dates come from mastery_events. Badges earned before that table existed have no date and rank last.
create or replace function public.get_badge_pins()
returns table (id uuid, username text, pin text)
language sql stable security definer set search_path = public as $$
  with subs(badge, subject) as (values
    ('historian','history'), ('master-builder','building-technology'),
    ('city-shaper','theory-of-architecture-and-planning'),
    ('by-the-book','professional-practice'), ('visionary','architectural-design')),
  cnt as (
    select p.user_id, s.badge, s.subject, sum(jsonb_array_length(m.value->'mastered'))::int as n
    from progress p
    cross join subs s
    cross join lateral jsonb_each(case when jsonb_typeof(p.data::jsonb->s.subject) = 'object'
                                       then p.data::jsonb->s.subject else '{}'::jsonb end) m
    where jsonb_typeof(m.value->'mastered') = 'array'
    group by 1, 2, 3),
  lv as (
    select c.*,
      case when n >= 100 then 3 when n >= 50 then 2 else 1 end as lvl,
      (case when n >= 100 then 100 when n >= 50 then 50 else 25 end)
        - (n - (select count(*) from mastery_events e
                where e.user_id = c.user_id and e.subject_id = c.subject))::int as k
    from cnt c where n >= 25),
  got as (
    select l.*, case when k >= 1 then (
      select e.mastered_at from mastery_events e
      where e.user_id = l.user_id and e.subject_id = l.subject
      order by e.mastered_at offset greatest(l.k - 1, 0) limit 1) end as at
    from lv l)
  select distinct on (pr.id) pr.id, pr.username::text,
    case when pr.pinned_badge like '!' || g.badge || ':%' then '!' else '' end || g.badge || ':' || g.lvl
  from profiles pr join got g on g.user_id = pr.id
  order by pr.id, coalesce(pr.pinned_badge like '!' || g.badge || ':%', false) desc,
           g.at desc nulls last, g.lvl desc, g.n desc;
$$;
revoke execute on function public.get_badge_pins() from public, anon;
grant execute on function public.get_badge_pins() to authenticated;
