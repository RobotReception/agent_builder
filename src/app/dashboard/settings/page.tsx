'use client';

import { useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Settings, Building2, User, Globe, Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { currentCompany, profile } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [companyName, setCompanyName] = useState(currentCompany?.name || '');
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [language, setLanguage] = useState(profile?.language || 'ar');
  const [timezone, setTimezone] = useState(profile?.timezone || 'Asia/Riyadh');

  const handleSaveCompany = async () => {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/tenants/${currentCompany?.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: companyName }),
      });
      if (res.ok) {
        toast.success('تم حفظ إعدادات الشركة');
      } else {
        toast.error('فشل في حفظ الإعدادات');
      }
    } catch {
      toast.error('حدث خطأ');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, phone, language, timezone }),
      });
      if (res.ok) {
        toast.success('تم حفظ الملف الشخصي');
      } else {
        toast.error('فشل في حفظ الملف الشخصي');
      }
    } catch {
      toast.error('حدث خطأ');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Settings className="h-7 w-7 text-primary" />
          الإعدادات
        </h1>
        <p className="text-muted-foreground">إدارة إعدادات الشركة والملف الشخصي</p>
      </div>

      <Separator />

      {/* Company Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            إعدادات الشركة
          </CardTitle>
          <CardDescription>المعلومات الأساسية عن شركتك</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="companyName">اسم الشركة</Label>
              <Input
                id="companyName"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="companySlug">المعرف</Label>
              <Input
                id="companySlug"
                value={currentCompany?.slug || ''}
                disabled
                dir="ltr"
                className="bg-muted"
              />
            </div>
          </div>
          <Button onClick={handleSaveCompany} disabled={isSaving} className="gap-2">
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            حفظ إعدادات الشركة
          </Button>
        </CardContent>
      </Card>

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            الملف الشخصي
          </CardTitle>
          <CardDescription>معلوماتك الشخصية وتفضيلاتك</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fullName">الاسم الكامل</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input
                id="email"
                value={profile?.email || ''}
                disabled
                dir="ltr"
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">رقم الهاتف</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                dir="ltr"
              />
            </div>
          </div>

          <Separator className="my-4" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                اللغة
              </Label>
              <Select value={language} onValueChange={(val) => val && setLanguage(val)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ar">العربية</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>المنطقة الزمنية</Label>
              <Select value={timezone} onValueChange={(val) => val && setTimezone(val)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Asia/Riyadh">الرياض (UTC+3)</SelectItem>
                  <SelectItem value="Asia/Dubai">دبي (UTC+4)</SelectItem>
                  <SelectItem value="Africa/Cairo">القاهرة (UTC+2)</SelectItem>
                  <SelectItem value="Europe/London">لندن (UTC+0)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button onClick={handleSaveProfile} disabled={isSaving} className="gap-2">
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            حفظ الملف الشخصي
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
