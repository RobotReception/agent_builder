import { createServerSupabaseClient } from '@/lib/supabase-server';
import { createAuditEntry, getClientInfo } from '@/lib/audit';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'يجب تسجيل الدخول أولاً' }, { status: 401 });
    }

    // Find the invitation
    const { data: invitation, error: invError } = await supabase
      .from('company_invitations')
      .select('*')
      .eq('token', token)
      .eq('status', 'pending')
      .single();

    if (invError || !invitation) {
      return NextResponse.json({ error: 'الدعوة غير صالحة أو منتهية' }, { status: 404 });
    }

    // Check if expired
    if (new Date(invitation.expires_at) < new Date()) {
      await supabase
        .from('company_invitations')
        .update({ status: 'expired' })
        .eq('id', invitation.id);
      return NextResponse.json({ error: 'الدعوة منتهية الصلاحية' }, { status: 400 });
    }

    // Check email match
    if (invitation.email !== user.email) {
      return NextResponse.json({ error: 'الدعوة مخصصة لبريد إلكتروني آخر' }, { status: 403 });
    }

    // Check if already a member
    const { data: existingMember } = await supabase
      .from('company_memberships')
      .select('id')
      .eq('company_id', invitation.company_id)
      .eq('user_id', user.id)
      .single();

    if (existingMember) {
      return NextResponse.json({ error: 'أنت عضو بالفعل في هذه الشركة' }, { status: 400 });
    }

    // Create membership
    const { error: memberError } = await supabase
      .from('company_memberships')
      .insert({
        company_id: invitation.company_id,
        user_id: user.id,
        role: invitation.role,
        status: 'active',
        invited_by: invitation.invited_by,
        joined_at: new Date().toISOString(),
      });

    if (memberError) {
      return NextResponse.json({ error: memberError.message }, { status: 500 });
    }

    // Update invitation status
    await supabase
      .from('company_invitations')
      .update({ status: 'accepted', accepted_at: new Date().toISOString() })
      .eq('id', invitation.id);

    // Audit log
    const clientInfo = getClientInfo(request);
    await supabase.from('audit_logs').insert(
      createAuditEntry({
        company_id: invitation.company_id,
        user_id: user.id,
        action: 'accept_invite',
        resource_type: 'invitation',
        resource_id: invitation.id,
        new_values: { email: user.email, role: invitation.role },
        ...clientInfo,
      })
    );

    // Set company cookie
    const response = NextResponse.json({
      data: { company_id: invitation.company_id },
      message: 'تم قبول الدعوة بنجاح',
    });
    response.cookies.set('current_company_id', invitation.company_id, {
      path: '/',
      maxAge: 31536000,
      sameSite: 'lax',
    });

    return response;
  } catch (error) {
    console.error('Accept invitation error:', error);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}
