import { createServerSupabaseClient } from '@/lib/supabase-server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }

    const companyId = request.cookies.get('current_company_id')?.value;
    if (!companyId) {
      return NextResponse.json({ error: 'لم يتم تحديد شركة' }, { status: 400 });
    }

    const months = parseInt(request.nextUrl.searchParams.get('months') || '6');

    const { data: history, error } = await supabase
      .from('usage_tracking')
      .select('*')
      .eq('company_id', companyId)
      .order('period_start', { ascending: false })
      .limit(months);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: history || [] });
  } catch (error) {
    console.error('Get usage history error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}
