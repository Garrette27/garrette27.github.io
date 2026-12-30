-- The time card rule as one SQL query. The rule is written in plain words in examples.txt.
-- It reads punch(person, kind, at), where `at` counts minutes, and stores nothing.
-- Written for SQLite. Other databases spell dates and yes-or-no answers a little differently.

with
pressed as ( -- every punch beside the one before it. In a tie the time-out comes first
  select person, kind, at, lag(kind) over clock as last_kind, at - lag(at) over clock as since_last
  from punch
  window clock as (partition by person order by at, kind desc)
),
happened as ( -- the same button pressed again within five minutes is one punch
  select person, kind, at, lag(kind) over clock as last_kind, at - lag(at) over clock as since_last
  from pressed
  where last_kind is null or last_kind <> kind or since_last > 5
  window clock as (partition by person order by at, kind desc)
),
matched as ( -- a time-out closes the punch before it, if that is a time-in at most sixteen hours old
  select person, kind, at, since_last,
         kind = 'out' and coalesce(last_kind = 'in' and since_last <= 960, false) as closes
  from happened
),
beside as (
  select person, kind, at, closes,
         case when lead(closes) over clock then lead(since_last) over clock end as minutes,
         -- a time-in within six hours of a closing time-out carries on the same work day
         case when lag(closes) over clock and since_last <= 360 then 0 else 1 end as starts_day
  from matched
  window clock as (partition by person order by at, kind desc)
),
time_ins as (
  select person, at, minutes, sum(starts_day) over (partition by person order by at) as work_day_number
  from beside
  where kind = 'in'
),
answers as (
  select person, min(at) over (partition by person, work_day_number) as day_began,
         minutes, 0 as no_time_in, minutes is null as no_time_out
  from time_ins
  union all
  select person, at, null, 1, 0
  from beside
  where kind = 'out' and not closes
)
select person,
       date(day_began * 60, 'unixepoch') as work_day,
       coalesce(sum(minutes), 0) as minutes,
       max(no_time_in) as no_time_in,
       max(no_time_out) as no_time_out
from answers
group by person, work_day
order by person, work_day
