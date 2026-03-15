import { createServerSupabaseClient } from '@/lib/supabase-server';
import { inviteMemberSchema } from '@/lib/validators';
import { createAuditEntry, getClientInfo } from '@/lib/audit';
import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';

export async function POST(request: NextRequest) {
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

    if (!membership || !['owner', 'admin'].includes(membership.role)) {
      return NextResponse.json({ error: 'ليس لديك صلاحية لإرسال دعوات' }, { status: 403 });
    }

    const body = await request.json();
    const validated = inviteMemberSchema.parse(body);

    // Check if already a member
    const { data: existingMember } = await supabase
      .from('company_memberships')
      .select('id')
      .eq('company_id', companyId)
      .eq('user_id', (
        await supabase.from('users').select('id').eq('email', validated.email).single()
      ).data?.id || '00000000-0000-0000-0000-000000000000')
      .single();

    if (existingMember) {
      return NextResponse.json({ error: 'المستخدم عضو بالفعل في الشركة' }, { status: 400 });
    }

    // Check existing pending invitation
    const { data: existingInvite } = await supabase
      .from('company_invitations')
      .select('id')
      .eq('company_id', companyId)
      .eq('email', validated.email)
      .eq('status', 'pending')
      .single();

    if (existingInvite) {
      return NextResponse.json({ error: 'توجد دعوة معلقة لهذا البريد' }, { status: 400 });
    }

    // Generate token
    const token = randomBytes(32).toString('hex');

    const { data: invitation, error } = await supabase
      .from('company_invitations')
      .insert({
        company_id: companyId,
        email: validated.email,
        role: validated.role,
        token,
        invited_by: user.id,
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
        company_id: companyId,
        user_id: user.id,
        action: 'invite',
        resource_type: 'invitation',
        resource_id: invitation.id,
        new_values: { email: validated.email, role: validated.role },
        ...clientInfo,
      })
    );

    // TODO: Send invitation email
    console.log(`📧 Invitation email to ${validated.email}: ${process.env.NEXT_PUBLIC_APP_URL}/invite/${token}`);

    return NextResponse.json({ data: invitation, message: 'تم إرسال الدعوة بنجاح' }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && 'issues' in error) {
      return NextResponse.json({ error: 'بيانات غير صالحة' }, { status: 400 });
    }
    console.error('Invite member error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}
