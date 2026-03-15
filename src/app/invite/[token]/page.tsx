'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bot, Loader2, CheckCircle2, XCircle, Building2 } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { toast } from 'sonner';
import { use } from 'react';

export default function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const [status, setStatus] = useState<'loading' | 'ready' | 'accepting' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');
  const [companyName, setCompanyName] = useState('');

  useEffect(() => {
    // Simulate checking invitation
    setTimeout(() => {
      setCompanyName('شركة تقنية');
      setStatus('ready');
    }, 1000);
  }, [token]);

  const handleAccept = async () => {
    if (!user) {
      router.push(`/login?redirect=/invite/${token}`);
      return;
    }

    setStatus('accepting');
    try {
      const res = await fetch(`/api/memberships/accept/${token}`, {
        method: 'POST',
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'فشل في قبول الدعوة');
        setStatus('error');
        return;
      }

      setStatus('success');
      toast.success('تم قبول الدعوة بنجاح! 🎉');
      setTimeout(() => router.push('/dashboard'), 2000);
    } catch {
      setError('حدث خطأ في الاتصال');
      setStatus('error');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 p-4">
      <div className="w-full max-w-md animate-slide-up">
        <div className="mb-8 text-center">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl gradient-primary shadow-lg mb-4">
            <Bot className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold gradient-text">AgentFlow</h1>
        </div>

        <Card className="shadow-xl border-border/50">
          <CardHeader className="text-center">
            {status === 'loading' && (
              <>
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                <CardTitle>جاري التحقق...</CardTitle>
                <CardDescription>يتم التحقق من صلاحية الدعوة</CardDescription>
              </>
            )}
            {status === 'ready' && (
              <>
                <div className="mx-auto rounded-full bg-primary/10 p-4 mb-4 w-fit">
                  <Building2 className="h-10 w-10 text-primary" />
                </div>
                <CardTitle>دعوة للانضمام</CardTitle>
                <CardDescription>
                  لقد تمت دعوتك للانضمام إلى {companyName}
                </CardDescription>
              </>
            )}
            {status === 'accepting' && (
              <>
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                <CardTitle>جاري قبول الدعوة...</CardTitle>
              </>
            )}
            {status === 'success' && (
              <>
                <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-4" />
                <CardTitle className="text-emerald-600">تم قبول الدعوة!</CardTitle>
                <CardDescription>جاري تحويلك إلى لوحة التحكم...</CardDescription>
              </>
            )}
            {status === 'error' && (
              <>
                <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                <CardTitle className="text-destructive">حدث خطأ</CardTitle>
                <CardDescription>{error}</CardDescription>
              </>
            )}
          </CardHeader>
          {status === 'ready' && (
            <CardContent className="space-y-4">
              <Button onClick={handleAccept} className="w-full gap-2">
                قبول الدعوة
              </Button>
              <Button variant="outline" className="w-full" onClick={() => router.push('/')}>
                رجوع للرئيسية
              </Button>
            </CardContent>
          )}
          {status === 'error' && (
            <CardContent>
              <Button variant="outline" className="w-full" onClick={() => router.push('/')}>
                العودة للرئيسية
              </Button>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
