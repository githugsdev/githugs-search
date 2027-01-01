-- What time every search happened. Never the words or who it was.
-- what is new when it asked Brave, saved for a repeat, full when it hit the limit, and broken when it didn't work
create table if not exists searches (
  id integer primary key,
  at integer not null,
  what text not null
);
create index if not exists searches_by_time on searches (at);
