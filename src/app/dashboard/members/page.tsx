'use client';

import { MemberList } from '@/components/dashboard/MemberList';
import { InvitationForm } from '@/components/dashboard/InvitationForm';
import { RolePermissionMatrix } from '@/components/dashboard/RolePermissionMatrix';
import { useMembers } from '@/hooks/useMembers';
import { usePermissions } from '@/hooks/usePermissions';
import { Badge } from '@/components/ui/badge';
import { Users, Mail, Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import type { MembershipRole } from '@/types';

export default function MembersPage() {
  const { members, invitations, isLoading, inviteMember, updateMemberRole, removeMember } = useMembers();
  const { isOwnerOrAdmin } = usePermissions();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Users className="h-7 w-7 text-primary" />
            إدارة الأعضاء
          </h1>
          <p className="text-muted-foreground">
            إدارة أعضاء فريقك وصلاحياتهم
          </p>
        </div>
        {isOwnerOrAdmin && (
          <InvitationForm
            onInvite={async (email, role) => {
              await inviteMember.mutateAsync({ email, role });
            }}
            isLoading={inviteMember.isPending}
          />
        )}
      </div>

      <Separator />

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            الدعوات المعلقة
            <Badge variant="secondary" className="mr-2">{invitations.length}</Badge>
          </h2>
          <div className="space-y-2">
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between rounded-lg border border-border bg-card p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-primary/10 p-2">
                    <Mail className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium" dir="ltr">{inv.email}</p>
                    <p className="text-xs text-muted-foreground">
                      تنتهي في {new Date(inv.expires_at).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                </div>
                <Badge variant="outline">{inv.role}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Members List */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">
          الأعضاء الحاليون
          <Badge variant="secondary" className="mr-2">{members.length}</Badge>
        </h2>
        <MemberList
          members={members}
          isLoading={isLoading}
          onUpdateRole={(memberId, role) =>
            updateMemberRole.mutate({ memberId, role: role as MembershipRole  })
          }
          onRemove={(memberId) => removeMember.mutate(memberId)}
        />
      </div>

      <Separator />

      {/* Permission Matrix */}
      <RolePermissionMatrix />
    </div>
  );
}
