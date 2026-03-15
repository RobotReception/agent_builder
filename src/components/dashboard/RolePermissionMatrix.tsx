'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, X } from 'lucide-react';
import { ROLE_LABELS, type MembershipRole } from '@/types';
import { PERMISSION_MATRIX } from '@/lib/permissions';

const resources = [
  { key: 'company', label: 'الشركة' },
  { key: 'members', label: 'الأعضاء' },
  { key: 'agents', label: 'الوكلاء' },
  { key: 'tools', label: 'الأدوات' },
  { key: 'billing', label: 'الفواتير' },
  { key: 'settings', label: 'الإعدادات' },
  { key: 'audit_logs', label: 'سجلات التدقيق' },
];

const roles: MembershipRole[] = ['owner', 'admin', 'member', 'developer', 'viewer'];

export function RolePermissionMatrix() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">مصفوفة الصلاحيات</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">المورد</th>
                {roles.map((role) => (
                  <th key={role} className="text-center py-3 px-3">
                    <Badge variant="outline" className="text-xs">
                      {ROLE_LABELS[role]}
                    </Badge>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {resources.map((resource) => (
                <tr key={resource.key} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4 font-medium">{resource.label}</td>
                  {roles.map((role) => {
                    const perms = PERMISSION_MATRIX[role][resource.key];
                    const hasAccess = perms && perms.length > 0;
                    const hasManage = perms?.includes('manage');
                    return (
                      <td key={role} className="text-center py-3 px-3">
                        {hasAccess ? (
                          <div className="flex items-center justify-center">
                            <div className={`rounded-full p-1 ${hasManage ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-blue-100 dark:bg-blue-900/30'}`}>
                              <Check className={`h-3.5 w-3.5 ${hasManage ? 'text-emerald-600 dark:text-emerald-400' : 'text-blue-600 dark:text-blue-400'}`} />
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center">
                            <div className="rounded-full p-1 bg-red-100 dark:bg-red-900/30">
                              <X className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                            </div>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 p-0.5">
              <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span>إدارة كاملة</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="rounded-full bg-blue-100 dark:bg-blue-900/30 p-0.5">
              <Check className="h-3 w-3 text-blue-600 dark:text-blue-400" />
            </div>
            <span>قراءة فقط</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="rounded-full bg-red-100 dark:bg-red-900/30 p-0.5">
              <X className="h-3 w-3 text-red-600 dark:text-red-400" />
            </div>
            <span>بدون صلاحية</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
