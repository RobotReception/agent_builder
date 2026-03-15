import { createServerSupabaseClient } from '@/lib/supabase-server';
import { updateCompanySchema } from '@/lib/validators';
import { createAuditEntry, getClientInfo } from '@/lib/audit';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }

    const { data: company, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !company) {
      return NextResponse.json({ error: 'الشركة غير موجودة' }, { status: 404 });
    }

    return NextResponse.json({ data: company });
  } catch (error) {
    console.error('Get tenant error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }

    // Check permission (owner/admin)
    const { data: membership } = await supabase
      .from('company_memberships')
      .select('role')
      .eq('company_id', id)
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    if (!membership || !['owner', 'admin'].includes(membership.role)) {
      return NextResponse.json({ error: 'ليس لديك صلاحية' }, { status: 403 });
    }

    const body = await request.json();
    const validated = updateCompanySchema.parse(body);

    // Get old values for audit
    const { data: oldCompany } = await supabase
      .from('companies')
      .select('*')
      .eq('id', id)
      .single();

    const { data: company, error } = await supabase
      .from('companies')
      .update(validated)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Audit log
    const clientInfo = getClientInfo(request);
    await supabase.from('audit_logs').insert(
      createAuditEntry({
        company_id: id,
        user_id: user.id,
        action: 'update',
        resource_type: 'company',
        resource_id: id,
        old_values: oldCompany,
        new_values: company,
        ...clientInfo,
      })
    );

    return NextResponse.json({ data: company, message: 'تم تحديث الشركة' });
  } catch (error) {
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json({ error: 'بيانات غير صالحة' }, { status: 400 });
    }
    console.error('Update tenant error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }

    // Only owner can delete
    const { data: membership } = await supabase
      .from('company_memberships')
      .select('role')
      .eq('company_id', id)
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    if (!membership || membership.role !== 'owner') {
      return NextResponse.json({ error: 'فقط المالك يمكنه حذف الشركة' }, { status: 403 });
    }

    // Soft delete
    const { error } = await supabase
      .from('companies')
      .update({ status: 'deleted', deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Audit log
    const clientInfo = getClientInfo(request);
    await supabase.from('audit_logs').insert(
      createAuditEntry({
        company_id: id,
        user_id: user.id,
        action: 'delete',
        resource_type: 'company',
        resource_id: id,
        ...clientInfo,
      })
    );

    return NextResponse.json({ message: 'تم حذف الشركة' });
  } catch (error) {
    console.error('Delete tenant error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}
