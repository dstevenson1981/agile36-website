-- Agile36 AI certifications are one day, four hours, matching Executive GenAI Leadership.
-- Collapses upcoming two-day spans onto the start date and keeps the existing daily window.
UPDATE course_schedules
SET
  end_date = ((start_date AT TIME ZONE timezone)::date + end_time) AT TIME ZONE timezone,
  duration = '4 Hours',
  updated_at = NOW()
WHERE course_slug IN (
  'ai-agent-builder',
  'ai-app-builder',
  'ai-driven-scrum-master',
  'ai-workflow-automation',
  'generative-ai-project-managers',
  'certified-ai-product-manager'
)
  AND start_date >= NOW()
  AND (end_date AT TIME ZONE timezone)::date > (start_date AT TIME ZONE timezone)::date;
