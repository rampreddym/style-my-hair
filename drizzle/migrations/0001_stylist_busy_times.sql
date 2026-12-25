CREATE OR REPLACE FUNCTION public.get_stylist_busy_times(_stylist_id uuid)
RETURNS TABLE(starts_at timestamptz, duration_minutes integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT a.appointment_date, COALESCE(s.duration_minutes, 30)
  FROM public.appointments a
  LEFT JOIN public.stylist_services s ON s.id = a.service_id
  WHERE a.stylist_id = _stylist_id
    AND a.status <> 'cancelled'
    AND a.appointment_date > now() - interval '1 day'
    AND a.appointment_date < now() + interval '60 days'
  ORDER BY a.appointment_date
$$;

REVOKE ALL ON FUNCTION public.get_stylist_busy_times(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_stylist_busy_times(uuid) TO authenticated, service_role;