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

    // Verify user belongs to company
    const { data: membership } = await supabase
      .from('company_memberships')
      .select('role')
      .eq('company_id', companyId)
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    if (!membership) {
      return NextResponse.json({ error: 'ليس لديك صلاحية' }, { status: 403 });
    }

    const { data: members, error } = await supabase
      .from('company_memberships')
      .select('*, user:users(*)')
      .eq('company_id', companyId)
      .neq('status', 'revoked')
      .order('created_at', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: members });
  } catch (error) {
    console.error('Get memberships error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}
