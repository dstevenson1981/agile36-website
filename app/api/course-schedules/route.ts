import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  hasRtePrivateAccess,
  isRtePublicEnrollmentOpen,
  RTE_PRIVATE_COOKIE,
  RTE_SCHEDULE_LINK_ENABLED,
} from '@/app/lib/rte-public-weekend';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const courseSlug = searchParams.get('course_slug') || searchParams.get('course');
    const status = searchParams.get('status') || 'active';
    const scheduleId = searchParams.get('schedule_id') || searchParams.get('schedule');
    const includeHidden =
      searchParams.get('include_hidden') === '1' ||
      searchParams.get('include_hidden') === 'true';
    const rtePrivate = hasRtePrivateAccess(request.cookies.get(RTE_PRIVATE_COOKIE)?.value);
    const rteRegistrationClosed =
      !rtePrivate && !RTE_SCHEDULE_LINK_ENABLED && !isRtePublicEnrollmentOpen();
    const allowHiddenList =
      courseSlug === 'release-train-engineer' &&
      (isRtePublicEnrollmentOpen() || (includeHidden && RTE_SCHEDULE_LINK_ENABLED));

    // Check if Supabase is configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const supabaseKey = serviceRoleKey || anonKey;

    if (!supabaseUrl || !supabaseKey) {
      console.error('Supabase environment variables are not configured');
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Create Supabase client
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // When fetching a specific schedule by ID (e.g. for direct checkout), include hidden schedules
    if (scheduleId) {
      const { data: schedule, error } = await supabase
        .from('course_schedules')
        .select('*')
        .eq('id', scheduleId)
        .eq('status', status)
        .single();

      if (error) {
        console.error('Supabase error:', error);
        return NextResponse.json(
          { error: `Failed to fetch schedule: ${error.message}` },
          { status: 500 }
        );
      }
      const rteScheduleClosed =
        schedule?.course_slug === 'release-train-engineer' && rteRegistrationClosed;
      return NextResponse.json({
        success: true,
        data: schedule && !rteScheduleClosed ? [schedule] : [],
      });
    }

    // Build query - only active, future schedules.
    // Try with hidden filter first (excludes hidden schedules when column exists).
    let query = supabase
      .from('course_schedules')
      .select('*')
      .eq('status', status)
      .gte('start_date', new Date().toISOString())
      .order('start_date', { ascending: true });

    if (!allowHiddenList) {
      query = query.or('hidden.is.null,hidden.eq.false');
    }

    if (courseSlug) query = query.eq('course_slug', courseSlug);

    let { data, error } = await query;

    // If hidden column doesn't exist (PostgreSQL 42703), retry without the filter
    if (error && (error.code === '42703' || String(error.message).includes('column "hidden" does not exist'))) {
      query = supabase
        .from('course_schedules')
        .select('*')
        .eq('status', status)
        .gte('start_date', new Date().toISOString())
        .order('start_date', { ascending: true });
      if (courseSlug) query = query.eq('course_slug', courseSlug);
      const retry = await query;
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: `Failed to fetch schedules: ${error.message}` },
        { status: 500 }
      );
    }

    const rows = rteRegistrationClosed
      ? (data || []).filter((row) => row.course_slug !== 'release-train-engineer')
      : data || [];

    return NextResponse.json({ success: true, data: rows });
  } catch (error: any) {
    console.error('Error fetching course schedules:', error);
    return NextResponse.json(
      { error: `Failed to fetch schedules: ${error?.message || 'Unknown error'}` },
      { status: 500 }
    );
  }
}

