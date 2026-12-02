"use client";

import { useState } from "react";
import EnrollNowLink from "@/app/components/schedule/EnrollNowLink";
import ScheduleInstructorPanel from "@/app/components/schedule/ScheduleInstructorPanel";
import ScheduleInstructorRow from "@/app/components/schedule/ScheduleInstructorRow";
import {
  calculateDiscount,
  formatDateRange,
  formatDaysOfWeek,
  formatDurationLabel,
  formatHoursPerDay,
  formatTimeRange,
  formatTimezonePillLabel,
  getScheduleUrgency,
  type CourseScheduleRow,
} from "@/app/lib/schedule-display";
import { getScheduleInstructorProfile } from "@/app/lib/schedule-instructors";
import { isClaudePartnerCourse } from "@/app/lib/course-partners";
import ClaudePartnerBadge from "@/app/components/ClaudePartnerBadge";

type ScheduleCardProps = {
  schedule: CourseScheduleRow;
  courseSlug: string;
  quantity: number;
  onQuantityChange: (delta: number) => void;
  onGroupInquiry: () => void;
  brochureHref?: string;
  onBrochureClick?: () => void;
  brochureLabel?: string;
  examLabel?: string;
  showSafeBadges?: boolean;
  premium?: boolean;
  enrollLabel?: string;
  /** Override default `/courses/{slug}/schedule/checkout`. */
  checkoutBasePath?: string;
};

function BrochureLink({
  href,
  onClick,
  label,
}: {
  href?: string;
  onClick?: () => void;
  label: string;
}) {
  const className =
    "inline-flex items-center gap-2 text-sm font-medium text-[#B8860B] hover:text-[#B8860B] hover:underline transition-colors";

  const icon = (
    <svg className="h-4 w-4 shrink-0 text-[#B8860B]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {icon}
        {label}
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
    );
  }

  if (href) {
    return (
      <a href={href} download target="_blank" rel="noopener noreferrer" className={className}>
        {icon}
        {label}
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </a>
    );
  }

  return null;
}

export default function ScheduleCard({
  schedule,
  courseSlug,
  quantity,
  onQuantityChange,
  onGroupInquiry,
  brochureHref,
  onBrochureClick,
  brochureLabel = "Download brochure",
  examLabel,
  showSafeBadges = false,
  premium = false,
  enrollLabel = "Enroll Now",
  checkoutBasePath,
}: ScheduleCardProps) {
  const [shareCopied, setShareCopied] = useState(false);
  const [instructorExpanded, setInstructorExpanded] = useState(false);
  const urgency = getScheduleUrgency(schedule);
  const totalPrice = (parseFloat(schedule.price) * quantity).toFixed(2);
  const unitPrice = parseFloat(schedule.price);
  const discount = schedule.original_price
    ? calculateDiscount(parseFloat(schedule.original_price), unitPrice)
    : 0;
  const hasBrochure = Boolean(brochureHref || onBrochureClick);
  const timeRange = formatTimeRange(schedule.start_time, schedule.end_time);
  const tzPill = formatTimezonePillLabel(schedule.timezone);
  const hoursPerDay = formatHoursPerDay(schedule.start_time, schedule.end_time);
  const durationLabel = formatDurationLabel(schedule.duration);
  const daysOfWeek = formatDaysOfWeek(schedule.start_date, schedule.end_date, schedule.timezone);
  const batchType = schedule.is_weekend === true ? "Weekend" : "Weekday";
  // Match ScheduleInstructorRow fallback so Learn More works when instructor_name is blank.
  const instructorDisplayName = schedule.instructor_name?.trim() || "Martina Svoboda";
  const instructorProfile = getScheduleInstructorProfile(instructorDisplayName);
  const hasMetaIcons = Boolean(hoursPerDay || durationLabel || daysOfWeek);
  const checkoutBase =
    checkoutBasePath ?? `/courses/${courseSlug}/schedule/checkout`;

  const handleShare = async () => {
    const url = `${window.location.origin}${checkoutBase}?schedule=${schedule.id}&course=${courseSlug}&quantity=${quantity}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Agile36 Course", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2000);
    } catch {
      /* user cancelled share */
    }
  };

  const columnDivider = premium
    ? "relative lg:border-l lg:border-solid lg:border-[#111111]/10"
    : "relative lg:before:content-[''] lg:before:absolute lg:before:left-0 lg:before:top-5 lg:before:bottom-5 lg:before:w-0 lg:before:border-l lg:before:border-dotted lg:before:border-gray-300";

  return (
    <article className={`relative overflow-hidden bg-white transition-all ${
      premium
        ? "rounded-2xl border border-[#111111]/20 shadow-[0_20px_50px_-35px_rgba(17, 17, 17,.55)] hover:-translate-y-0.5 hover:border-[#B8860B]/35 hover:shadow-[0_28px_60px_-34px_rgba(17, 17, 17,.6)]"
        : "rounded-[10px] border border-[#e0e0e0] shadow-[0_2px_10px_rgba(0,0,0,0.07)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.1)]"
    }`}>
      {premium ? <div className="absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-[#B8860B] via-[#f59e0b] to-[#111111]" /> : null}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Left — schedule & instructor */}
        <div className={`flex flex-col gap-4 p-5 lg:p-6 ${premium ? "bg-white lg:p-7" : ""}`}>
          <div>
            {premium ? (
              <div className="mb-3 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-700">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  Live cohort
                </span>
                {urgency.show ? <span className="text-[10px] font-semibold text-[#B8860B]">{urgency.message}</span> : null}
              </div>
            ) : null}
            <h3 className="text-xl font-semibold tracking-[-0.03em] text-[#111111]">
              {formatDateRange(schedule.start_date, schedule.end_date, schedule.timezone)}
            </h3>

            {(timeRange || tzPill) && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {timeRange && (
                  <p className="text-[15px] font-semibold tracking-tight text-[#111111]">
                    {timeRange}
                  </p>
                )}
                <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs font-medium text-gray-500">
                  {tzPill}
                </span>
              </div>
            )}

            {hasMetaIcons && (
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-gray-500">
                {hoursPerDay && (
                  <span className="inline-flex items-center gap-1.5">
                    <svg className="h-4 w-4 shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.75}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    {hoursPerDay}
                  </span>
                )}
                {durationLabel && (
                  <span className="inline-flex items-center gap-1.5">
                    <svg className="h-4 w-4 shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.75}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    {durationLabel}
                  </span>
                )}
                {daysOfWeek && (
                  <span className="inline-flex items-center gap-1.5">
                    <svg className="h-4 w-4 shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.75}
                        d="M12 14l9-5-9-5-9 5 9 5z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.75}
                        d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                      />
                    </svg>
                    {daysOfWeek}
                  </span>
                )}
              </div>
            )}

            <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-600">
              <svg className="h-4 w-4 shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                />
              </svg>
              Online • {batchType} Batch
            </p>
          </div>

          <div className="border-t border-dotted border-gray-300 pt-4">
            <ScheduleInstructorRow
              instructorName={schedule.instructor_name}
              instructorImage={schedule.instructor_image}
              language={schedule.language}
              examIncluded={schedule.exam_included}
              examLabel={examLabel}
              variant="prominent"
              isExpanded={instructorExpanded}
              onToggleExpand={
                instructorProfile
                  ? () => setInstructorExpanded((open) => !open)
                  : undefined
              }
            />
          </div>

          {isClaudePartnerCourse(courseSlug) ? (
            <ClaudePartnerBadge variant="mark" />
          ) : showSafeBadges ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-blue-700">
                SAFe
              </span>
              <span className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-600">
                Silver Partner
              </span>
            </div>
          ) : null}
        </div>

        {/* Middle — curriculum, qty, urgency */}
        <div
          className={`flex flex-col items-center justify-between gap-5 p-5 lg:p-6 ${
            premium
              ? "border-t border-solid border-[#111111]/10 bg-[#fffaf2] lg:mx-0 lg:border-t-0"
              : "mx-5 border-t border-dotted border-gray-300 lg:mx-0 lg:border-t-0"
          } ${columnDivider}`}
        >
          {hasBrochure && (
            <div className="w-full">
              <BrochureLink href={brochureHref} onClick={onBrochureClick} label={brochureLabel} />
            </div>
          )}

          <div className={`flex items-center bg-white px-1 py-1 ${premium ? "rounded-xl border border-[#B8860B]/25 shadow-[0_8px_20px_-14px_rgba(217,119,6,.7)]" : "rounded-lg border border-gray-200 shadow-[inset_0_1px_4px_rgba(0,0,0,0.06)]"}`}>
            <button
              type="button"
              onClick={() => onQuantityChange(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-md text-lg text-gray-600 transition-colors hover:bg-white hover:text-gray-900"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="w-10 text-center text-base font-semibold text-gray-900">{quantity}</span>
            <button
              type="button"
              onClick={() => onQuantityChange(1)}
              className="flex h-9 w-9 items-center justify-center rounded-md text-lg text-gray-600 transition-colors hover:bg-white hover:text-gray-900"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          {urgency.show && !premium && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#B8860B]">
              <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {urgency.message}
            </p>
          )}

          <button
            type="button"
            onClick={onGroupInquiry}
            className="text-center text-sm text-[#B8860B] hover:underline"
          >
            More than 5 participants? <span className="font-semibold">Enquire Now »</span>
          </button>
        </div>

        {/* Right — pricing & CTA */}
        <div
          className={`flex flex-col gap-4 p-5 lg:p-6 ${
            premium
              ? "border-t border-solid border-[#111111]/10 bg-[#eef3f8] lg:mx-0 lg:border-t-0 lg:p-7"
              : "mx-5 border-t border-dotted border-gray-300 lg:mx-0 lg:border-t-0"
          } ${columnDivider}`}
        >
          {premium ? (
            <p className="text-right text-[10px] font-semibold uppercase tracking-[0.15em] text-[#64748b]">Your tuition</p>
          ) : null}
          <div className="text-right">
            {schedule.original_price && (
              <div className="flex items-center justify-end gap-2">
                <span className="text-sm text-gray-400 line-through">USD {schedule.original_price}</span>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#B8860B]">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#B8860B]/15 text-[10px]">%</span>
                  {discount}% OFF
                </span>
              </div>
            )}
            <p className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-[#111111]">USD {totalPrice}</p>
          </div>

          <div className="flex items-center gap-2">
            <EnrollNowLink
              courseSlug={courseSlug}
              scheduleId={schedule.id}
              quantity={quantity}
              label={enrollLabel}
              checkoutBasePath={checkoutBasePath}
              className={`flex-1 px-4 py-3 text-center text-sm font-semibold transition-all ${
                premium
                  ? "rounded-xl bg-[#111111] text-white shadow-[0_10px_24px_-12px_rgba(17,17,17,.8)] hover:bg-[#000000] hover:shadow-[0_14px_28px_-12px_rgba(17,17,17,.9)]"
                  : "rounded-lg bg-[#F5B942] text-[#111111] shadow-sm hover:bg-[#e0a82e]"
              }`}
            />
            <button
              type="button"
              onClick={handleShare}
              className={`flex h-11 w-11 shrink-0 items-center justify-center border text-gray-500 transition-colors ${
                premium
                  ? "rounded-xl border-[#111111]/15 bg-white hover:border-[#B8860B]/35 hover:text-[#B8860B]"
                  : "rounded-lg border-gray-200 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-700"
              }`}
              title={shareCopied ? "Link copied!" : "Share enrollment link"}
              aria-label="Share enrollment link"
            >
              {shareCopied ? (
                <svg className="h-5 w-5 text-[#B8860B]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {instructorExpanded && instructorProfile && (
        <ScheduleInstructorPanel profile={instructorProfile} />
      )}
    </article>
  );
}
