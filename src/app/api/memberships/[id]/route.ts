import { createServerSupabaseClient } from '@/lib/supabase-server';
import { updateMemberSchema } from '@/lib/validators';
import { createAuditEntry, getClientInfo } from '@/lib/audit';
import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: membershipId } = await params;
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }

    // Get membership to update
    const { data: target } = await supabase
      .from('company_memberships')
      .select('*')
      .eq('id', membershipId)
      .single();

    if (!target) {
      return NextResponse.json({ error: 'العضوية غير موجودة' }, { status: 404 });
    }

    // Check permission
    const { data: currentMembership } = await supabase
      .from('company_memberships')
      .select('role')
      .eq('company_id', target.company_id)
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    if (!currentMembership || !['owner', 'admin'].includes(currentMembership.role)) {
      return NextResponse.json({ error: 'ليس لديك صلاحية' }, { status: 403 });
    }

    // Can't change owner role unless you're also owner
    if (target.role === 'owner' && currentMembership.role !== 'owner') {
      return NextResponse.json({ error: 'لا يمكن تغيير دور المالك' }, { status: 403 });
    }

    const body = await request.json();
    const validated = updateMemberSchema.parse(body);

    const { data: updated, error } = await supabase
      .from('company_memberships')
      .update({ role: validated.role })
      .eq('id', membershipId)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Audit log
    const clientInfo = getClientInfo(request);
    await supabase.from('audit_logs').insert(
      createAuditEntry({
        company_id: target.company_id,
        user_id: user.id,
        action: 'update',
        resource_type: 'membership',
        resource_id: membershipId,
        old_values: { role: target.role },
        new_values: { role: validated.role },
        ...clientInfo,
      })
    );

    return NextResponse.json({ data: updated, message: 'تم تحديث الدور' });
  } catch (error) {
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json({ error: 'بيانات غير صالحة' }, { status: 400 });
    }
    console.error('Update membership error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: membershipId } = await params;
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }

    const { data: target } = await supabase
      .from('company_memberships')
      .select('*')
      .eq('id', membershipId)
      .single();

    if (!target) {
      return NextResponse.json({ error: 'العضوية غير موجودة' }, { status: 404 });
    }

    // Can't remove owner
    if (target.role === 'owner') {
      return NextResponse.json({ error: 'لا يمكن إزالة المالك' }, { status: 403 });
    }

    // Check permission
    const { data: currentMembership } = await supabase
      .from('company_memberships')
      .select('role')
      .eq('company_id', target.company_id)
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    if (!currentMembership || !['owner', 'admin'].includes(currentMembership.role)) {
      return NextResponse.json({ error: 'ليس لديك صلاحية' }, { status: 403 });
    }

    // Soft revoke
    const { error } = await supabase
      .from('company_memberships')
      .update({ status: 'revoked' })
      .eq('id', membershipId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Audit log
    const clientInfo = getClientInfo(request);
    await supabase.from('audit_logs').insert(
      createAuditEntry({
        company_id: target.company_id,
        user_id: user.id,
        action: 'delete',
        resource_type: 'membership',
        resource_id: membershipId,
        old_values: target,
        ...clientInfo,
      })
    );

    return NextResponse.json({ message: 'تم إزالة العضو' });
  } catch (error) {
    console.error('Delete membership error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}
