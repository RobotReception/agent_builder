'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { CreditCard, Check, Crown, Sparkles, Zap } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { PLAN_LABELS, PLAN_LIMITS, type CompanyPlan } from '@/types';
import { cn } from '@/lib/utils';

const plans: { key: CompanyPlan; icon: typeof Crown; popular?: boolean; price: string }[] = [
  { key: 'free', icon: Zap, price: 'مجاني' },
  { key: 'starter', icon: Sparkles, price: '$29/شهر', popular: false },
  { key: 'professional', icon: Crown, price: '$79/شهر', popular: true },
  { key: 'enterprise', icon: Crown, price: 'مخصص' },
];

export default function BillingPage() {
  const { currentCompany } = useAuth();
  const currentPlan = currentCompany?.plan || 'free';

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <CreditCard className="h-7 w-7 text-primary" />
          الفواتير والاشتراكات
        </h1>
        <p className="text-muted-foreground">إدارة خطة الاشتراك والفوترة</p>
      </div>

      <Separator />

      {/* Current Plan */}
      <Card className="border-primary/20 bg-gradient-to-l from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle>الخطة الحالية</CardTitle>
          <CardDescription>
            أنت حالياً على خطة{' '}
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              {PLAN_LABELS[currentPlan]}
            </Badge>
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Plans Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map(({ key, icon: Icon, popular, price }) => {
          const limits = PLAN_LIMITS[key];
          const isCurrent = currentPlan === key;

          return (
            <Card
              key={key}
              className={cn(
                'relative overflow-hidden transition-all hover:shadow-lg',
                popular && 'border-primary shadow-md',
                isCurrent && 'ring-2 ring-primary'
              )}
            >
              {popular && (
                <div className="absolute top-0 left-0 right-0 bg-primary py-1 text-center text-xs font-medium text-primary-foreground">
                  الأكثر شيوعاً
                </div>
              )}
              <CardHeader className={cn(popular && 'pt-8')}>
                <div className="flex items-center gap-2">
                  <Icon className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">{PLAN_LABELS[key]}</CardTitle>
                </div>
                <p className="text-2xl font-bold mt-2">{price}</p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    <span>{limits.max_agents >= 999999 ? 'وكلاء غير محدودة' : `${limits.max_agents} وكلاء`}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    <span>{limits.max_tools >= 999999 ? 'أدوات غير محدودة' : `${limits.max_tools} أدوات`}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    <span>{limits.max_members >= 999999 ? 'أعضاء غير محدودين' : `${limits.max_members} أعضاء`}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    <span>
                      {limits.max_tokens >= 999999999
                        ? 'توكنات غير محدودة'
                        : `${(limits.max_tokens / 1000).toLocaleString('ar-SA')}K توكن`}
                    </span>
                  </div>
                </div>
                <Button
                  variant={isCurrent ? 'outline' : popular ? 'default' : 'outline'}
                  className="w-full mt-4"
                  disabled={isCurrent}
                >
                  {isCurrent ? 'خطتك الحالية' : 'ترقية'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
