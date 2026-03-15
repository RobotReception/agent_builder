import { createServerSupabaseClient } from '@/lib/supabase-server';
import { loginSchema } from '@/lib/validators';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = loginSchema.parse(body);
    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: validated.email,
      password: validated.password,
    });

    if (error) {
      return NextResponse.json({ error: 'بيانات الدخول غير صحيحة' }, { status: 401 });
    }

    // Update last login
    await supabase
      .from('users')
      .update({ last_login_at: new Date().toISOString() })
      .eq('id', data.user.id);

    // Get user's companies
    const { data: memberships } = await supabase
      .from('company_memberships')
      .select('company_id')
      .eq('user_id', data.user.id)
      .eq('status', 'active')
      .limit(1);

    const response = NextResponse.json({
      data: { user: data.user, session: data.session },
      message: 'تم تسجيل الدخول بنجاح',
    });

    // Set company cookie if user has a company
    if (memberships && memberships.length > 0) {
      response.cookies.set('current_company_id', memberships[0].company_id, {
        path: '/',
        maxAge: 31536000,
        sameSite: 'lax',
      });
    }

    return response;
  } catch (error) {
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json({ error: 'بيانات غير صالحة' }, { status: 400 });
    }
    console.error('Login error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}
