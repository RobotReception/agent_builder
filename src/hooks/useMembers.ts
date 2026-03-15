'use client';

import { useAuth } from '@/components/providers/AuthProvider';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase';
import type { MemberWithUser, CompanyInvitation } from '@/types';

export function useMembers() {
  const { currentCompany } = useAuth();
  const supabase = createClient();
  const queryClient = useQueryClient();

  const membersQuery = useQuery({
    queryKey: ['members', currentCompany?.id],
    queryFn: async (): Promise<MemberWithUser[]> => {
      if (!currentCompany) return [];
      const { data, error } = await supabase
        .from('company_memberships')
        .select('*, user:users(*)')
        .eq('company_id', currentCompany.id)
        .neq('status', 'revoked')
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data as MemberWithUser[];
    },
    enabled: !!currentCompany,
  });

  const invitationsQuery = useQuery({
    queryKey: ['invitations', currentCompany?.id],
    queryFn: async (): Promise<CompanyInvitation[]> => {
      if (!currentCompany) return [];
      const { data, error } = await supabase
        .from('company_invitations')
        .select('*')
        .eq('company_id', currentCompany.id)
        .eq('status', 'pending')
        .order('invited_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!currentCompany,
  });

  const inviteMember = useMutation({
    mutationFn: async ({ email, role }: { email: string; role: string }) => {
      const res = await fetch('/api/memberships/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'فشل في إرسال الدعوة');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    },
  });

  const updateMemberRole = useMutation({
    mutationFn: async ({ memberId, role }: { memberId: string; role: string }) => {
      const res = await fetch(`/api/memberships/${memberId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'فشل في تحديث الدور');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });

  const removeMember = useMutation({
    mutationFn: async (memberId: string) => {
      const res = await fetch(`/api/memberships/${memberId}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'فشل في إزالة العضو');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });

  return {
    members: membersQuery.data || [],
    invitations: invitationsQuery.data || [],
    isLoading: membersQuery.isLoading,
    isInvitationsLoading: invitationsQuery.isLoading,
    inviteMember,
    updateMemberRole,
    removeMember,
    refetch: () => {
      membersQuery.refetch();
      invitationsQuery.refetch();
    },
  };
}
