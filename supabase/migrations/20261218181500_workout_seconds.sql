alter table public.workout_sessions
  add column duracion_segundos integer check (duracion_segundos >= 0),
  drop constraint workout_sessions_duracion_minutos_check,
  add constraint workout_sessions_duracion_minutos_check check (duracion_minutos >= 1);
