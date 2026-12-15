-- Combo checkout leads must not schedule the $150 OFF recovery email.
-- The abandoned-checkout signal sends the combo promo-ending notice instead.

CREATE OR REPLACE FUNCTION public.trigger_process_enrollment_lead()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE
  edge_function_url text;
  service_role_key text;
  payload jsonb;
BEGIN
  IF NEW.course_slug = 'combo' OR NEW.course_slug LIKE 'combo-%' THEN
    RETURN NEW;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.enrollment_leads
    WHERE lower(email) = lower(NEW.email)
      AND course_slug LIKE 'combo-%'
      AND created_at > NOW() - interval '6 hours'
      AND id <> NEW.id
  ) THEN
    RETURN NEW;
  END IF;

  BEGIN
    SELECT value INTO service_role_key
    FROM app_config
    WHERE key = 'service_role_key'
    LIMIT 1;
  EXCEPTION
    WHEN undefined_table THEN
      service_role_key := NULL;
  END;

  IF service_role_key IS NULL OR service_role_key = '' THEN
    RAISE WARNING 'Service role key not configured. Trigger will not call Edge Function.';
    RETURN NEW;
  END IF;

  edge_function_url := 'https://slvpmjewohyncpmvjdkc.supabase.co/functions/v1/process-enrollment-lead';

  payload := jsonb_build_object(
    'record', jsonb_build_object(
      'id', NEW.id,
      'email', NEW.email,
      'first_name', NEW.first_name,
      'last_name', NEW.last_name,
      'created_at', NEW.created_at,
      'course_slug', NEW.course_slug
    )
  );

  PERFORM
    net.http_post(
      url := edge_function_url,
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || service_role_key
      ),
      body := payload::text
    );

  RAISE NOTICE 'Edge Function call initiated for enrollment lead: %', NEW.email;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Error calling process-enrollment-lead Edge Function: %', SQLERRM;
    RETURN NEW;
END;
$function$;
