import { createServerSupabaseClient } from '@/lib/supabase-server';
import { signupSchema } from '@/lib/validators';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = signupSchema.parse(body);
    const supabase = await createServerSupabaseClient();

    // 1. Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: validated.email,
      password: validated.password,
      options: {
        data: {
          full_name: validated.full_name,
        },
      },
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    if (!authData.user) {
      return NextResponse.json({ error: 'فشل في إنشاء الحساب' }, { status: 500 });
    }

    // 2. Check slug availability
    const { data: existingCompany } = await supabase
      .from('companies')
      .select('id')
      .eq('slug', validated.company_slug)
      .single();

    if (existingCompany) {
      return NextResponse.json({ error: 'معرف الشركة مستخدم مسبقاً' }, { status: 400 });
    }

    // 3. Create company (trigger will auto-create owner membership)
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .insert({
        name: validated.company_name,
        slug: validated.company_slug,
        status: 'trial',
        plan: 'free',
        trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      })
      .select()
      .single();

    if (companyError) {
      return NextResponse.json({ error: companyError.message }, { status: 500 });
    }

    // Set company cookie
    const response = NextResponse.json(
      { data: { user: authData.user, company }, message: 'تم إنشاء الحساب بنجاح' },
      { status: 201 }
    );
    response.cookies.set('current_company_id', company.id, {
      path: '/',
      maxAge: 31536000,
      sameSite: 'lax',
    });

    return response;
  } catch (error) {
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json({ error: 'بيانات غير صالحة', details: error }, { status: 400 });
    }
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}
