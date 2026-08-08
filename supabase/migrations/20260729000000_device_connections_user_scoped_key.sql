-- A connection identifier such as `integration_strava` is meaningful only
-- within a user's account. A global primary key prevents a second user from
-- connecting the same service and then causes RLS to reject the upsert.
alter table public.device_connections
  drop constraint if exists device_connections_pkey;

alter table public.device_connections
  add constraint device_connections_pkey primary key (user_id, id);
