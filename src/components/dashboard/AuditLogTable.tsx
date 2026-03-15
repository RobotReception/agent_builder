'use client';

import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Loader2, FileText, User, Building2, Users, Settings, CreditCard, Shield } from 'lucide-react';
import type { AuditLogWithUser, AuditAction } from '@/types';

interface AuditLogTableProps {
  logs: AuditLogWithUser[];
  isLoading: boolean;
}

const actionLabels: Record<AuditAction, string> = {
  create: 'إنشاء',
  read: 'قراءة',
  update: 'تحديث',
  delete: 'حذف',
  login: 'دخول',
  logout: 'خروج',
  invite: 'دعوة',
  accept_invite: 'قبول دعوة',
};

const actionColors: Record<AuditAction, string> = {
  create: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  read: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  update: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  delete: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  login: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  logout: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  invite: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  accept_invite: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
};

const resourceIcons: Record<string, typeof FileText> = {
  company: Building2,
  membership: Users,
  invitation: User,
  settings: Settings,
  billing: CreditCard,
  user: User,
};

export function AuditLogTable({ logs, isLoading }: AuditLogTableProps) {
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
            <TableHead className="text-right">العملية</TableHead>
            <TableHead className="text-right">المستخدم</TableHead>
            <TableHead className="text-right">المورد</TableHead>
            <TableHead className="text-right">التاريخ</TableHead>
            <TableHead className="text-right">التفاصيل</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => {
            const ResourceIcon = resourceIcons[log.resource_type] || Shield;
            return (
              <TableRow key={log.id} className="transition-colors hover:bg-muted/30">
                <TableCell>
                  <Badge variant="secondary" className={actionColors[log.action]}>
                    {actionLabels[log.action]}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">
                  {log.user?.full_name || log.user?.email || 'نظام'}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm">
                    <ResourceIcon className="h-4 w-4 text-muted-foreground" />
                    <span>{log.resource_type}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(log.created_at).toLocaleString('ar-SA', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                  {log.new_values
                    ? JSON.stringify(log.new_values).slice(0, 50) + '...'
                    : '-'}
                </TableCell>
              </TableRow>
            );
          })}
          {logs.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
                لا توجد سجلات تدقيق بعد
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
