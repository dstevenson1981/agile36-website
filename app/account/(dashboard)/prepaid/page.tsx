import { redirect } from 'next/navigation';
import { createClient } from '@/app/lib/supabase/server';
import { DATE_LATER_SCHEDULE_ID } from '@/app/lib/pay-later';
import PrepaidCredits from '../PrepaidCredits';

export const dynamic = 'force-dynamic';

export default async function PrepaidOrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/account/login?next=/account/prepaid');

  const email = user.email?.trim();
  const { data: creditRows } = email
    ? await supabase
        .from('orders')
        .select('payment_intent_id, course_name, course_slug')
        .eq('schedule_id', DATE_LATER_SCHEDULE_ID)
        .eq('payment_status', 'succeeded')
        .ilike('customer_email', email)
    : { data: [] };
  const credits = (creditRows ?? [])
    .filter((row) => row.payment_intent_id && row.course_slug)
    .map((row) => ({
      paymentIntentId: String(row.payment_intent_id),
      courseName: String(row.course_name || row.course_slug),
      courseSlug: String(row.course_slug),
    }));

  return (
    <div>
      <h1 className="text-2xl font-normal text-[#111111] mb-2" style={{ letterSpacing: '-0.03em' }}>Prepaid orders</h1>
      <p className="text-[#64748b] mb-8">Choose a class date. You will not be charged again.</p>
      {credits.length === 0 ? (
        <p className="text-[#64748b]">You have no open prepaid orders.</p>
      ) : (
        <PrepaidCredits credits={credits} />
      )}
    </div>
  );
}
