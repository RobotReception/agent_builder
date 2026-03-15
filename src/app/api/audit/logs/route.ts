import { createServerSupabaseClient } from '@/lib/supabase-server';
import { auditLogFilterSchema } from '@/lib/validators';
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

    // Check permission
    const { data: membership } = await supabase
      .from('company_memberships')
      .select('role')
      .eq('company_id', companyId)
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    if (!membership || !['owner', 'admin', 'developer'].includes(membership.role)) {
      return NextResponse.json({ error: 'ليس لديك صلاحية لعرض السجلات' }, { status: 403 });
    }

    const searchParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const filters = auditLogFilterSchema.parse(searchParams);

    let query = supabase
      .from('audit_logs')
      .select('*, user:users(id, email, full_name, avatar_url)', { count: 'exact' })
      .eq('company_id', companyId)
      .order('created_at', { ascending: false });

    if (filters.action) query = query.eq('action', filters.action);
    if (filters.resource_type) query = query.eq('resource_type', filters.resource_type);
    if (filters.user_id) query = query.eq('user_id', filters.user_id);
    if (filters.from_date) query = query.gte('created_at', filters.from_date);
    if (filters.to_date) query = query.lte('created_at', filters.to_date);

    const from = (filters.page - 1) * filters.per_page;
    const to = from + filters.per_page - 1;
    query = query.range(from, to);

    const { data: logs, count, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      data: logs,
      total: count || 0,
      page: filters.page,
      per_page: filters.per_page,
      total_pages: Math.ceil((count || 0) / filters.per_page),
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}
