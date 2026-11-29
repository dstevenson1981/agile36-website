-- Expire the Nov 23 RTE Pro class exam immediately.
-- The old static /rte-pro-class page is retired in the app and returns 404.

UPDATE public.pro_practice_exam_links
SET
  is_active = false,
  expires_at = '2026-11-29 07:46:00-05:00',
  notes = 'Nov 23 RTE class. Expired November 29, 2026.'
WHERE path = '/rte-pro-nov23';
