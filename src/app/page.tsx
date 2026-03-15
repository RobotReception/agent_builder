import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Bot,
  Shield,
  Users,
  Zap,
  BarChart3,
  Lock,
  Globe,
  ArrowLeft,
  Check,
  Sparkles,
  Crown,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const features = [
  {
    icon: Shield,
    title: 'أمان متقدم',
    description: 'عزل تام بين المستأجرين مع Row Level Security وتشفير كامل للبيانات',
  },
  {
    icon: Users,
    title: 'إدارة الفرق',
    description: 'نظام أدوار وصلاحيات متعدد المستويات مع دعوات عبر البريد الإلكتروني',
  },
  {
    icon: Zap,
    title: 'وكلاء ذكية',
    description: 'بناء وإدارة وكلاء ذكاء اصطناعي متخصصين لأعمالك (قريباً)',
  },
  {
    icon: BarChart3,
    title: 'تحليلات شاملة',
    description: 'تتبع الاستخدام والأداء مع لوحة تحكم تفاعلية وسجلات تدقيق',
  },
  {
    icon: Lock,
    title: 'صلاحيات دقيقة',
    description: 'تحكم كامل في من يستطيع الوصول لماذا مع مصفوفة صلاحيات مرنة',
  },
  {
    icon: Globe,
    title: 'دعم عربي كامل',
    description: 'واجهة عربية كاملة مع دعم RTL والوضع الداكن والتصميم المتجاوب',
  },
];

const plans = [
  {
    name: 'مجاني',
    price: '0',
    features: ['5 وكلاء', '10 أدوات', '3 أعضاء', '100K توكن'],
    popular: false,
  },
  {
    name: 'أساسي',
    price: '29',
    features: ['10 وكلاء', '25 أدوات', '10 أعضاء', '500K توكن'],
    popular: false,
  },
  {
    name: 'احترافي',
    price: '79',
    features: ['50 وكلاء', '100 أدوات', '50 أعضاء', '2M توكن'],
    popular: true,
  },
  {
    name: 'مؤسسي',
    price: 'مخصص',
    features: ['غير محدود', 'غير محدود', 'غير محدود', 'غير محدود'],
    popular: false,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-primary">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">AgentFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">تسجيل الدخول</Button>
            </Link>
            <Link href="/signup">
              <Button className="gap-2">
                ابدأ مجاناً
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden py-20 sm:py-32">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 right-1/4 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute bottom-1/4 left-1/4 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
        </div>

        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <Badge variant="secondary" className="mb-6 bg-primary/10 text-primary text-sm px-4 py-1">
            <Sparkles className="ml-1 h-3.5 w-3.5" />
            المنصة الأولى من نوعها عربياً
          </Badge>
          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
            أنشئ وكلاء{' '}
            <span className="gradient-text">ذكاء اصطناعي</span>
            {' '}لأعمالك
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            منصة SaaS احترافية لإدارة وكلاء الذكاء الاصطناعي مع نظام متعدد المستأجرين،
            إدارة فرق متقدمة، وأمان على مستوى المؤسسات
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/signup">
              <Button size="lg" className="gap-2 text-lg px-8 h-12 shadow-lg shadow-primary/25">
                ابدأ تجربتك المجانية
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="#features">
              <Button variant="outline" size="lg" className="text-lg px-8 h-12">
                اكتشف المزيد
              </Button>
            </Link>
          </div>

          {/* Dashboard Preview Placeholder */}
          <div className="mt-16 mx-auto max-w-5xl">
            <div className="rounded-2xl border border-border/50 bg-card/50 p-2 shadow-2xl backdrop-blur">
              <div className="rounded-xl bg-gradient-to-br from-primary/5 via-card to-primary/10 p-8 sm:p-12">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'شركات تعمل', value: '500+' },
                    { label: 'وكلاء ذكية', value: '2,000+' },
                    { label: 'رسالة يومياً', value: '1M+' },
                    { label: 'وقت التشغيل', value: '99.9%' },
                  ].map((stat) => (
                    <div key={stat.label} className="text-center">
                      <p className="text-2xl sm:text-3xl font-bold gradient-text">{stat.value}</p>
                      <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 sm:py-32 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold sm:text-4xl">كل ما تحتاجه لإدارة وكلائك</h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              منصة متكاملة مصممة بأحدث التقنيات لتوفير تجربة احترافية
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card
                key={feature.title}
                className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-border/50"
              >
                <CardContent className="p-6">
                  <div className="mb-4 inline-flex rounded-xl bg-primary/10 p-3 transition-transform group-hover:scale-110">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold sm:text-4xl">خطط أسعار مرنة</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              ابدأ مجاناً وتدرج حسب احتياجاتك
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={`relative overflow-hidden transition-all hover:shadow-lg ${
                  plan.popular ? 'border-primary shadow-md scale-105' : 'border-border/50'
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-primary py-1.5 text-center text-xs font-medium text-primary-foreground">
                    <Crown className="inline h-3.5 w-3.5 ml-1" />
                    الأكثر شيوعاً
                  </div>
                )}
                <CardHeader className={plan.popular ? 'pt-10' : ''}>
                  <CardTitle className="text-lg">{plan.name}</CardTitle>
                  <p className="text-3xl font-bold mt-2">
                    {plan.price === 'مخصص' ? (
                      plan.price
                    ) : (
                      <>
                        <span className="text-lg text-muted-foreground">$</span>
                        {plan.price}
                        <span className="text-sm text-muted-foreground font-normal">/شهر</span>
                      </>
                    )}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                  <Link href="/signup" className="block pt-4">
                    <Button
                      variant={plan.popular ? 'default' : 'outline'}
                      className="w-full"
                    >
                      {plan.price === '0' ? 'ابدأ مجاناً' : 'اختر الخطة'}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-32 bg-muted/30">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold sm:text-4xl">
            جاهز لبناء وكلائك الذكية؟
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            انضم لأكثر من 500 شركة تستخدم AgentFlow لأتمتة أعمالها
          </p>
          <div className="mt-8">
            <Link href="/signup">
              <Button size="lg" className="gap-2 text-lg px-10 h-13 shadow-lg shadow-primary/25">
                ابدأ الآن مجاناً
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold gradient-text">AgentFlow</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} AgentFlow. جميع الحقوق محفوظة.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
