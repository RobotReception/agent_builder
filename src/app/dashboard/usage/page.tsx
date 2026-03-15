'use client';

import { UsageProgress } from '@/components/dashboard/UsageProgress';
import { useAuth } from '@/components/providers/AuthProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { BarChart3, TrendingUp } from 'lucide-react';
import { PLAN_LABELS, PLAN_LIMITS } from '@/types';

export default function UsagePage() {
  const { currentCompany } = useAuth();
  const plan = currentCompany?.plan || 'free';
  const limits = PLAN_LIMITS[plan];

  const usageItems = [
    {
      label: 'الوكلاء',
      current: 0,
      limit: limits.max_agents,
    },
    {
      label: 'الأدوات',
      current: 0,
      limit: limits.max_tools,
    },
    {
      label: 'التوكنات',
      current: 0,
      limit: limits.max_tokens,
      format: 'tokens' as const,
    },
    {
      label: 'الأعضاء',
      current: 1,
      limit: limits.max_members,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <BarChart3 className="h-7 w-7 text-primary" />
          الاستخدام والحدود
        </h1>
        <p className="text-muted-foreground">
          تتبع استخدامك وحدود خطتك
        </p>
      </div>

      <Separator />

      {/* Current Plan Banner */}
      <Card className="border-primary/20 bg-gradient-to-l from-primary/5 to-transparent">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUp className="h-5 w-5 text-primary" />
            خطتك الحالية
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-3">
          <Badge variant="secondary" className="bg-primary/10 text-primary text-base px-4 py-1">
            {PLAN_LABELS[plan]}
          </Badge>
          <span className="text-sm text-muted-foreground">
            الفترة الحالية: {new Date().toLocaleDateString('ar-SA', { month: 'long', year: 'numeric' })}
          </span>
        </CardContent>
      </Card>

      {/* Usage Progress */}
      <UsageProgress items={usageItems} />
    </div>
  );
}
