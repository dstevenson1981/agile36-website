import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/app/lib/supabase/server';
import { hasAiProductManagementExamAccess } from '@/app/lib/exams/ai-product-management-access';
import { hasAiProductManagementCourseAccess } from '@/app/lib/course-materials';
import { hasPracticeExamHubAccess } from '@/app/lib/practice-exams';
import AccountNav from '../AccountNav';
import { DATE_LATER_SCHEDULE_ID } from '@/app/lib/pay-later';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const hdrs = await headers();
  const pathWithSearch = hdrs.get('x-agile36-path') || '/account';
  const path = (pathWithSearch.split('?')[0] || '').replace(/\/$/, '') || '/';
  const isPublicRteExam = path === '/account/practice-exams/rte';

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isPublicRteExam) {
    return (
      <div className="min-h-screen bg-[#f6f9fd] text-[#111111]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</div>
      </div>
    );
  }

  if (!user) {
    redirect(`/account/login?next=${encodeURIComponent(pathWithSearch)}`);
  }

  const email = user.email?.trim();
  const [{ count: prepaidCount }, showCourseExams, showCourseMaterials, showPracticeExams] = await Promise.all([
    email
      ? supabase
          .from('orders')
          .select('id', { count: 'exact', head: true })
          .eq('schedule_id', DATE_LATER_SCHEDULE_ID)
          .eq('payment_status', 'succeeded')
          .ilike('customer_email', email)
      : Promise.resolve({ count: 0 }),
    hasAiProductManagementExamAccess(),
    hasAiProductManagementCourseAccess(),
    hasPracticeExamHubAccess(),
  ]);
  const showPrepaidOrders = (prepaidCount ?? 0) > 0;

  if (
    path.startsWith('/account/practice-exams') &&
    !showPracticeExams &&
    !isPublicRteExam
  ) {
    redirect('/account');
  }

  const isFullscreenExam = path === '/account/exams/ai-product-management';

  if (isFullscreenExam) {
    return <div className="min-h-screen bg-[#e8eef5]">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-[#f6f9fd] text-[#111111]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-56 flex-shrink-0">
            <AccountNav
              userEmail={user.email ?? undefined}
              showPrepaidOrders={showPrepaidOrders}
              showPracticeExams={showPracticeExams}
              showCourseExams={showCourseExams}
              showCourseMaterials={showCourseMaterials}
            />
          </aside>
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
