'use client';

import { useState, useEffect } from 'react';
import { AuditLogTable } from '@/components/dashboard/AuditLogTable';
import { useAuth } from '@/components/providers/AuthProvider';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FileText, Loader2 } from 'lucide-react';
import type { AuditLogWithUser, AuditAction } from '@/types';

export default function AuditPage() {
  const { currentCompany } = useAuth();
  const [logs, setLogs] = useState<AuditLogWithUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState<string>('all');

  useEffect(() => {
    const fetchLogs = async () => {
      if (!currentCompany) return;
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (actionFilter && actionFilter !== 'all') params.set('action', actionFilter);
        params.set('per_page', '50');

        const res = await fetch(`/api/audit/logs?${params}`);
        const data = await res.json();
        setLogs(data.data || []);
      } catch {
        setLogs([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLogs();
  }, [currentCompany, actionFilter]);

  const actionOptions: { value: string; label: string }[] = [
    { value: 'all', label: 'جميع العمليات' },
    { value: 'create', label: 'إنشاء' },
    { value: 'update', label: 'تحديث' },
    { value: 'delete', label: 'حذف' },
    { value: 'login', label: 'دخول' },
    { value: 'logout', label: 'خروج' },
    { value: 'invite', label: 'دعوة' },
    { value: 'accept_invite', label: 'قبول دعوة' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FileText className="h-7 w-7 text-primary" />
            سجلات التدقيق
          </h1>
          <p className="text-muted-foreground">تتبع جميع العمليات والتغييرات في النظام</p>
        </div>
        <Select value={actionFilter} onValueChange={(val) => setActionFilter(val ?? 'all')}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="فلتر العمليات" />
          </SelectTrigger>
          <SelectContent>
            {actionOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator />

      <AuditLogTable logs={logs} isLoading={isLoading} />
    </div>
  );
}
