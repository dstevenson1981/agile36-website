'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/app/lib/supabase/client';

const baseNavItems = [
  { href: '/account', label: 'Dashboard', icon: '🏠' },
  { href: '/account/profile', label: 'My Profile', icon: '👤' },
  { href: '/account/orders', label: 'Orders & Receipts', icon: '📄' },
];

export default function AccountNav({
  userEmail,
  showPrepaidOrders = false,
  showPracticeExams = false,
  showCourseExams = false,
  showCourseMaterials = false,
}: {
  userEmail?: string;
  /** Open prepaid credit with no class date yet. */
  showPrepaidOrders?: boolean;
  /** Pro practice exams — only when the user is enrolled in a supported course. */
  showPracticeExams?: boolean;
  /** AI PM course exam — shown when the user has a paid AI PM order. */
  showCourseExams?: boolean;
  /** Enrolled course materials (e.g. AI PM coursebook). */
  showCourseMaterials?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    ...(showPrepaidOrders
      ? [{ href: '/account/prepaid', label: 'Prepaid orders', icon: '🎫' }]
      : []),
    ...baseNavItems,
    ...(showPracticeExams
      ? [{ href: '/account/practice-exams', label: 'Pro Practice Exams', icon: '📝' }]
      : []),
    ...(showCourseMaterials
      ? [{ href: '/account/materials', label: 'Course Materials', icon: '📚' }]
      : []),
    ...(showCourseExams
      ? [{ href: '/account/exams', label: 'Course Exams', icon: '🎓' }]
      : []),
  ];

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/account/login');
    router.refresh();
  };

  return (
    <nav className="rounded-2xl border border-[#111111]/10 bg-white p-4 shadow-sm sticky top-8 text-[#111111]">
      {userEmail && (
        <p className="text-sm text-[#111111]/70 mb-4 truncate" title={userEmail}>
          {userEmail}
        </p>
      )}
      <ul className="space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/account' && pathname.startsWith(item.href));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#111111] text-white'
                    : 'text-[#111111] hover:bg-[#111111]/10'
                }`}
              >
                <span aria-hidden="true">{item.icon}</span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 pt-4 border-t border-[#111111]/10 space-y-1">
        <Link
          href="/"
          className="flex items-center gap-3 px-4 py-2 text-sm font-medium text-[#111111] hover:bg-[#111111]/10 rounded-lg transition-colors"
        >
          ← Back to Courses
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2 text-sm font-medium text-[#111111] hover:bg-red-50 hover:text-red-700 w-full text-left rounded-lg transition-colors"
        >
          Log out
        </button>
      </div>
    </nav>
  );
}
