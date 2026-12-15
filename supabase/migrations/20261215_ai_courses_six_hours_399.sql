-- Agile36 AI certifications are one day, six hours, at $399.
-- Extends the daily window by two hours and keeps each class on its start date.
UPDATE course_schedules
SET
  end_time = start_time + interval '6 hours',
  end_date = (
    ((start_date AT TIME ZONE timezone)::date + (start_time + interval '6 hours'))
    AT TIME ZONE timezone
  ),
  duration = '6 Hours',
  price = 399,
  updated_at = NOW()
WHERE course_slug IN (
  'ai-agent-builder',
  'ai-app-builder',
  'ai-driven-scrum-master',
  'ai-workflow-automation',
  'generative-ai-project-managers',
  'certified-ai-product-manager',
  'executive-genai-leadership',
  'certified-genai-practitioner'
)
  AND start_date >= NOW();
