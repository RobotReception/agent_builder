'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { MoreHorizontal, UserMinus, ShieldCheck, Loader2 } from 'lucide-react';
import { ROLE_LABELS, STATUS_LABELS } from '@/types';
import type { MemberWithUser, MembershipRole } from '@/types';
import { usePermissions } from '@/hooks/usePermissions';

interface MemberListProps {
  members: MemberWithUser[];
  isLoading: boolean;
  onUpdateRole: (memberId: string, role: MembershipRole) => void;
  onRemove: (memberId: string) => void;
}

const roleBadgeColors: Record<string, string> = {
  owner: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  admin: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  member: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  developer: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  viewer: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
};

export function MemberList({ members, isLoading, onUpdateRole, onRemove }: MemberListProps) {
  const { isOwnerOrAdmin } = usePermissions();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="text-right">العضو</TableHead>
            <TableHead className="text-right">الدور</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-right">تاريخ الانضمام</TableHead>
            {isOwnerOrAdmin && <TableHead className="w-12"></TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.id} className="transition-colors hover:bg-muted/30">
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={member.user?.avatar_url || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {member.user?.full_name?.[0]?.toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm">{member.user?.full_name || 'بدون اسم'}</p>
                    <p className="text-xs text-muted-foreground">{member.user?.email}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className={roleBadgeColors[member.role]}>
                  {ROLE_LABELS[member.role]}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="text-xs">
                  {STATUS_LABELS[member.status] || member.status}
                </Badge>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {member.joined_at
                  ? new Date(member.joined_at).toLocaleDateString('ar-SA')
                  : '-'}
              </TableCell>
              {isOwnerOrAdmin && (
                <TableCell>
                  {member.role !== 'owner' && (
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-accent transition-colors cursor-pointer">
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        {(['admin', 'member', 'developer', 'viewer'] as MembershipRole[])
                          .filter((r) => r !== member.role)
                          .map((role) => (
                            <DropdownMenuItem
                              key={role}
                              onClick={() => onUpdateRole(member.id, role)}
                            >
                              <ShieldCheck className="ml-2 h-4 w-4" />
                              تغيير إلى {ROLE_LABELS[role]}
                            </DropdownMenuItem>
                          ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => onRemove(member.id)}
                          className="text-destructive"
                        >
                          <UserMinus className="ml-2 h-4 w-4" />
                          إزالة العضو
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
              )}
            </TableRow>
          ))}
          {members.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                لا يوجد أعضاء بعد
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
