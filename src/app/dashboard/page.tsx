'use client';

import { StatsCard } from '@/components/dashboard/StatsCard';
import { useAuth } from '@/components/providers/AuthProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Bot, Wrench, Activity, Clock, TrendingUp } from 'lucide-react';
import { PLAN_LABELS, ROLE_LABELS } from '@/types';

export default function DashboardPage() {
  const { currentCompany, currentMembership, profile } = useAuth();

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">
          مرحباً، {profile?.full_name || 'مستخدم'} 👋
        </h1>
        <p className="text-muted-foreground">
          إليك نظرة عامة على {currentCompany?.name || 'شركتك'}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="الأعضاء"
          value="3"
          description="أعضاء نشطون"
          icon={Users}
          trend={{ value: 12, positive: true }}
        />
        <StatsCard
          title="الوكلاء"
          value="0"
          description={`من ${currentCompany?.max_agents || 5} متاح`}
          icon={Bot}
        />
        <StatsCard
          title="الأدوات"
          value="0"
          description={`من ${currentCompany?.max_tools || 10} متاح`}
          icon={Wrench}
        />
        <StatsCard
          title="التوكنات المستخدمة"
          value="0"
          description="هذا الشهر"
          icon={Activity}
        />
      </div>

      {/* Info Cards */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Company Info */}
        <Card className="overflow-hidden">
          <CardHeader className="bg-gradient-to-l from-primary/5 to-transparent">
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-primary" />
              معلومات الشركة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">اسم الشركة</span>
              <span className="font-medium">{currentCompany?.name || '-'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">المعرف</span>
              <code className="rounded bg-muted px-2 py-0.5 text-sm" dir="ltr">
                {currentCompany?.slug || '-'}
              </code>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">الخطة</span>
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                {currentCompany ? PLAN_LABELS[currentCompany.plan] : '-'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">الحالة</span>
              <Badge variant="outline" className="border-emerald-300 text-emerald-600 dark:text-emerald-400">
                {currentCompany?.status === 'trial' ? 'فترة تجريبية' : 'نشط'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">دورك</span>
              <Badge>
                {currentMembership ? ROLE_LABELS[currentMembership.role] : '-'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="overflow-hidden">
          <CardHeader className="bg-gradient-to-l from-primary/5 to-transparent">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-primary" />
              النشاط الأخير
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="rounded-full bg-muted p-4 mb-4">
                <Activity className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                لا يوجد نشاط حديث بعد
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                سيظهر هنا آخر النشاطات عند البدء باستخدام المنصة
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
