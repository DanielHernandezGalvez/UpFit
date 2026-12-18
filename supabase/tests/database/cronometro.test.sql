begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into auth.users (id, email)
values ('eec77f44-e85a-4af2-a3da-36573e2fb329', 'cronometro@upfit.test');

insert into public.workout_sessions (user_id, fecha, duracion_minutos, duracion_segundos)
values
  ('eec77f44-e85a-4af2-a3da-36573e2fb329', current_date, null, null),
  ('eec77f44-e85a-4af2-a3da-36573e2fb329', current_date, 45, null),
  ('eec77f44-e85a-4af2-a3da-36573e2fb329', current_date, 1, 8),
  ('eec77f44-e85a-4af2-a3da-36573e2fb329', current_date, 360, 21601);

create temporary view ejemplos as
  select * from public.workout_sessions
  where user_id = 'eec77f44-e85a-4af2-a3da-36573e2fb329';

select is((select count(*) from ejemplos where duracion_minutos is null), 1::bigint,
  'Solo la sesión abierta se puede reanudar');
select is((select duracion_segundos from ejemplos where duracion_minutos = 45), null::integer,
  'El historial antiguo admite minutos sin segundos');
select is((select duracion_segundos from ejemplos where duracion_minutos = 1), 8,
  'Las sesiones breves conservan los segundos');
select is((select duracion_segundos from ejemplos where duracion_minutos = 360), 21601,
  'Los entrenamientos pueden superar cinco horas');
select throws_ok('update ejemplos set duracion_segundos = -1', '23514', null,
  'Se rechazan duraciones negativas');
select * from finish();
rollback;
