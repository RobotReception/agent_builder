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

    const now = new Date();
    const periodStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

    const { data: usage, error } = await supabase
      .from('usage_tracking')
      .select('*')
      .eq('company_id', companyId)
      .eq('period_start', periodStart)
      .single();

    if (error && error.code !== 'PGRST116') {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Get company plan limits
    const { data: company } = await supabase
      .from('companies')
      .select('plan, max_agents, max_tools, max_monthly_tokens')
      .eq('id', companyId)
      .single();

    return NextResponse.json({
      data: {
        usage: usage || {
          agents_count: 0,
          tools_count: 0,
          tokens_used: 0,
          api_calls_count: 0,
        },
        limits: company || {},
      },
    });
  } catch (error) {
    console.error('Get current usage error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}
