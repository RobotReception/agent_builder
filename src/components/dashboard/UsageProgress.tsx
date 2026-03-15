'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { getUsagePercentage, getUsageStatus, formatTokenCount } from '@/lib/usage';

interface UsageItem {
  label: string;
  current: number;
  limit: number;
  format?: 'number' | 'tokens';
}

interface UsageProgressProps {
  items: UsageItem[];
}

const statusColors = {
  normal: 'bg-emerald-500',
  warning: 'bg-amber-500',
  critical: 'bg-orange-500',
  exceeded: 'bg-red-500',
};

export function UsageProgress({ items }: UsageProgressProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map((item, index) => {
        const percentage = getUsagePercentage(item.current, item.limit);
        const status = getUsageStatus(percentage);
        const formattedCurrent = item.format === 'tokens' 
          ? formatTokenCount(item.current) 
          : item.current.toLocaleString('ar-SA');
        const formattedLimit = item.format === 'tokens'
          ? formatTokenCount(item.limit)
          : item.limit >= 999999
            ? '∞'
            : item.limit.toLocaleString('ar-SA');

        return (
          <Card key={index} className="overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-end justify-between">
                <span className="text-2xl font-bold">{formattedCurrent}</span>
                <span className="text-sm text-muted-foreground">/ {formattedLimit}</span>
              </div>
              <div className="relative">
                <Progress value={percentage} className="h-2" />
                <div
                  className={cn(
                    'absolute top-0 h-2 rounded-full transition-all',
                    statusColors[status]
                  )}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                />
              </div>
              <p className={cn(
                'text-xs font-medium',
                status === 'normal' && 'text-emerald-600 dark:text-emerald-400',
                status === 'warning' && 'text-amber-600 dark:text-amber-400',
                status === 'critical' && 'text-orange-600 dark:text-orange-400',
                status === 'exceeded' && 'text-red-600 dark:text-red-400',
              )}>
                {percentage}% مستخدم
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
