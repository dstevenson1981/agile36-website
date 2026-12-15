/**
 * Abandoned Checkout Signal
 *
 * Trigger: enrollment_leads with status='pending', order_id IS NULL, created_at > 1 hour ago
 * Action: Send follow-up email via SendGrid.
 * Combo checkouts get a promo-ending notice and never a discount code.
 *
 * Runs every 30 minutes via pg_cron
 */

import { sendEmail } from '../_shared/sendgrid-client.ts';
import { supabase } from '../_shared/supabase-client.ts';

interface EnrollmentLead {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  course_slug: string;
  course_name?: string;
  status: string;
  created_at: string;
}

interface CourseSchedule {
  id: string;
  course_name: string;
  course_slug: string;
  start_date: string;
  seats_available: number;
  price: number;
}

interface EmailTemplate {
  id: string;
  subject: string;
  body_text: string;
  body_html?: string;
  discount_code?: string;
  discount_amount?: number;
  course_name?: string;
}

const SUPPRESSED_EMAILS = new Set([
  'jgriffin@uihna.com',
  'cteadt@uihna.com',
]);

function isComboSlug(slug: string | undefined): boolean {
  const value = (slug || '').trim().toLowerCase();
  return value === 'combo' || value.startsWith('combo-');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function comboReturnUrl(slug: string): string {
  const id = slug.toLowerCase().startsWith('combo-') ? slug.slice('combo-'.length) : '';
  if (!id) return 'https://www.agile36.com/combo-courses';
  return `https://www.agile36.com/combo-courses/schedule?combo=${encodeURIComponent(id)}`;
}

function comboPromoEmail(firstName: string | undefined, courseName: string | undefined, slug: string) {
  const name = firstName?.trim() || 'there';
  const course = courseName?.trim() || 'your combo course';
  const url = comboReturnUrl(slug);
  const subject = 'The combo course promo ends tomorrow';
  const bodyText = `Hi ${name},\n\nThe combo course promo for ${course} will end tomorrow.\n\nFinish your enrollment here:\n${url}\n\nThank you,\nAgile36`;
  const bodyHtml = `<p>Hi ${escapeHtml(name)},</p><p>The combo course promo for ${escapeHtml(course)} will end tomorrow.</p><p><a href="${escapeHtml(url)}">Finish your enrollment</a></p><p>Thank you,<br>Agile36</p>`;
  return { subject, bodyText, bodyHtml };
}

Deno.serve(async (_req) => {
  try {
    console.log(`[${new Date().toISOString()}] Starting Abandoned Checkout Signal...`);

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

    const { data: abandonedLeads, error: leadsError } = await supabase
      .from('enrollment_leads')
      .select('*')
      .eq('status', 'pending')
      .is('order_id', null)
      .lt('created_at', oneHourAgo);

    if (leadsError) {
      console.error('Error querying enrollment_leads:', leadsError);
      return new Response(JSON.stringify({ success: false, error: leadsError.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!abandonedLeads || abandonedLeads.length === 0) {
      console.log('No abandoned checkouts to process');
      return new Response(JSON.stringify({ success: true, processed: 0, skipped: 0, errors: 0 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    console.log(`Found ${abandonedLeads.length} abandoned checkouts`);

    const leads = [...(abandonedLeads as EnrollmentLead[])].sort((a, b) => {
      return Number(isComboSlug(b.course_slug)) - Number(isComboSlug(a.course_slug));
    });

    let processed = 0;
    let skipped = 0;
    let errors = 0;
    const comboEmailsSent = new Set<string>();

    for (const lead of leads) {
      try {
        const { email, course_slug, first_name, last_name } = lead;
        const normalizedEmail = email.trim().toLowerCase();
        const comboLead = isComboSlug(course_slug);

        if (SUPPRESSED_EMAILS.has(normalizedEmail)) {
          console.log(`  Skipping ${email} - suppressed`);
          await supabase
            .from('enrollment_leads')
            .update({ status: 'abandoned', updated_at: new Date().toISOString() })
            .eq('id', lead.id);
          skipped++;
          continue;
        }

        const { data: paidOrders } = await supabase
          .from('orders')
          .select('id')
          .ilike('customer_email', normalizedEmail)
          .eq('payment_status', 'succeeded')
          .limit(1);

        if (paidOrders && paidOrders.length > 0) {
          console.log(`  Skipping ${email} - already paid`);
          await supabase
            .from('enrollment_leads')
            .update({ status: 'completed', updated_at: new Date().toISOString() })
            .eq('id', lead.id);
          skipped++;
          continue;
        }

        const { data: unsubscribed } = await supabase
          .from('email_unsubscribes')
          .select('id')
          .eq('email', email)
          .limit(1);

        if (unsubscribed && unsubscribed.length > 0) {
          console.log(`  Skipping ${email} - unsubscribed`);
          skipped++;
          continue;
        }

        if (!comboLead) {
          const createdAt = new Date(lead.created_at).getTime();
          const windowStart = new Date(createdAt - 6 * 60 * 60 * 1000).toISOString();
          const windowEnd = new Date(createdAt + 6 * 60 * 60 * 1000).toISOString();
          const { data: comboSiblings } = await supabase
            .from('enrollment_leads')
            .select('id')
            .ilike('email', normalizedEmail)
            .like('course_slug', 'combo-%')
            .gte('created_at', windowStart)
            .lte('created_at', windowEnd)
            .limit(1);

          if ((comboSiblings && comboSiblings.length > 0) || comboEmailsSent.has(normalizedEmail)) {
            console.log(`  Skipping ${email} - combo checkout, no promo code`);
            await supabase
              .from('enrollment_leads')
              .update({ status: 'abandoned', updated_at: new Date().toISOString() })
              .eq('id', lead.id);
            skipped++;
            continue;
          }
        }

        let subject = '';
        let bodyText = '';
        let bodyHtml = '';

        if (comboLead) {
          if (comboEmailsSent.has(normalizedEmail)) {
            console.log(`  Skipping ${email} - combo promo notice already sent`);
            await supabase
              .from('enrollment_leads')
              .update({ status: 'abandoned', updated_at: new Date().toISOString() })
              .eq('id', lead.id);
            skipped++;
            continue;
          }

          const promoEmail = comboPromoEmail(first_name, lead.course_name, course_slug);
          subject = promoEmail.subject;
          bodyText = promoEmail.bodyText;
          bodyHtml = promoEmail.bodyHtml;
        } else {
          const { data: cohorts } = await supabase
            .from('course_schedules')
            .select('*')
            .eq('course_slug', course_slug)
            .eq('status', 'active')
            .gt('start_date', new Date().toISOString())
            .order('start_date', { ascending: true })
            .limit(1);

          const cohort = cohorts?.[0] as CourseSchedule | undefined;

          let { data: templates } = await supabase
            .from('email_templates')
            .select('*')
            .eq('course_slug', course_slug)
            .eq('template_type', 'abandoned_cart')
            .eq('is_active', true)
            .limit(1);

          if (!templates || templates.length === 0) {
            const { data: genericTemplates } = await supabase
              .from('email_templates')
              .select('*')
              .eq('template_type', 'abandoned_cart')
              .eq('is_active', true)
              .limit(1);
            templates = genericTemplates;
          }

          if (!templates || templates.length === 0) {
            console.log(`  No template found for ${course_slug}, skipping`);
            skipped++;
            continue;
          }

          const template = templates[0] as EmailTemplate;

          let formattedDate = 'upcoming';
          let seatsLeft = 'limited';
          if (cohort?.start_date) {
            const startDate = new Date(cohort.start_date);
            formattedDate = startDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
            seatsLeft = String(cohort.seats_available || 'limited');
          }

          const replacements: Record<string, string> = {
            '{first_name}': first_name || 'there',
            '{last_name}': last_name || '',
            '{course_name}': lead.course_name || template.course_name || '',
            '{next_cohort_date}': formattedDate,
            '{seats_left}': seatsLeft,
            '{discount_code}': template.discount_code || '150OFF',
            '{discount_amount}': String(template.discount_amount || 150),
          };

          subject = template.subject;
          bodyText = template.body_text;
          bodyHtml = template.body_html || '';

          for (const [placeholder, value] of Object.entries(replacements)) {
            subject = subject.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
            bodyText = bodyText.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
            bodyHtml = bodyHtml.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
          }

          if (cohort && cohort.seats_available <= 10) {
            const urgencyText = `\n\nOnly ${seatsLeft} seats remaining for the ${formattedDate} cohort!`;
            const urgencyHtml = `<p style="color: #d32f2f; font-weight: bold;">Only ${seatsLeft} seats remaining for the ${formattedDate} cohort!</p>`;
            bodyText += urgencyText;
            bodyHtml = bodyHtml.replace('</body>', urgencyHtml + '</body>');
          }
        }

        const result = await sendEmail(
          email,
          `${first_name || ''} ${last_name || ''}`.trim() || 'there',
          subject,
          bodyText,
          bodyHtml || undefined
        );

        if (result.success) {
          console.log(`  Sent abandoned cart email to ${email}`);
          if (comboLead) comboEmailsSent.add(normalizedEmail);

          await supabase
            .from('enrollment_leads')
            .update({ status: 'abandoned', updated_at: new Date().toISOString() })
            .eq('id', lead.id);

          await supabase.from('email_queue').insert({
            recipient_email: email,
            recipient_name: `${first_name || ''} ${last_name || ''}`.trim(),
            subject: subject,
            body: bodyText,
            html_body: bodyHtml || null,
            scheduled_for: new Date().toISOString(),
            sent_at: new Date().toISOString(),
            status: 'sent',
          });

          processed++;
        } else {
          console.log(`  Failed to send to ${email}: ${result.error}`);
          errors++;
        }
      } catch (e: any) {
        console.error(`  Error processing lead ${lead.id}:`, e.message);
        errors++;
      }
    }

    const summary = { success: true, processed, skipped, errors };
    console.log(`[${new Date().toISOString()}] Completed:`, summary);

    return new Response(JSON.stringify(summary), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('Fatal error:', error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
