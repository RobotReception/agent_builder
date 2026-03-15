import { createServerSupabaseClient } from '@/lib/supabase-server';
import { createCompanySchema } from '@/lib/validators';
import { createAuditEntry, getClientInfo } from '@/lib/audit';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }

    const { data: memberships } = await supabase
      .from('company_memberships')
      .select('*, company:companies(*)')
      .eq('user_id', user.id)
      .eq('status', 'active');

    const companies = memberships?.map((m: { company: unknown }) => m.company).filter(Boolean) || [];
    return NextResponse.json({ data: companies });
  } catch (error) {
    console.error('Get tenants error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }

    const body = await request.json();
    const validated = createCompanySchema.parse(body);

    // Check slug availability
    const { data: existing } = await supabase
      .from('companies')
      .select('id')
      .eq('slug', validated.slug)
      .single();

    if (existing) {
      return NextResponse.json({ error: 'معرف الشركة مستخدم مسبقاً' }, { status: 400 });
    }

    const { data: company, error } = await supabase
      .from('companies')
      .insert({
        name: validated.name,
        slug: validated.slug,
        status: 'trial',
        plan: 'free',
        trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Audit log
    const clientInfo = getClientInfo(request);
    await supabase.from('audit_logs').insert(
      createAuditEntry({
        company_id: company.id,
        user_id: user.id,
        action: 'create',
        resource_type: 'company',
        resource_id: company.id,
        new_values: company,
        ...clientInfo,
      })
    );

    return NextResponse.json({ data: company, message: 'تم إنشاء الشركة بنجاح' }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json({ error: 'بيانات غير صالحة' }, { status: 400 });
    }
    console.error('Create tenant error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}
