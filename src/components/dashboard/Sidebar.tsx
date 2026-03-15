'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Settings,
  Users,
  CreditCard,
  FileText,
  BarChart3,
  Shield,
  Bot,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';
import { CompanySwitcher } from './CompanySwitcher';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'لوحة التحكم', permission: null },
  { href: '/dashboard/members', icon: Users, label: 'الأعضاء', permission: null },
  { href: '/dashboard/settings', icon: Settings, label: 'الإعدادات', permission: 'settings' as const },
  { href: '/dashboard/billing', icon: CreditCard, label: 'الفواتير', permission: 'billing' as const },
  { href: '/dashboard/audit', icon: FileText, label: 'سجلات التدقيق', permission: 'audit_logs' as const },
  { href: '/dashboard/usage', icon: BarChart3, label: 'الاستخدام', permission: null },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { canRead } = usePermissions();

  const filteredItems = navItems.filter(
    (item) => !item.permission || canRead(item.permission)
  );

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-72 flex-col border-l border-border bg-sidebar transition-transform duration-300 lg:static lg:translate-x-0',
          open ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo & Company Switcher */}
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold gradient-text">AgentFlow</span>
          </div>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Company Switcher */}
        <div className="border-b border-sidebar-border p-3">
          <CompanySwitcher />
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
          {filteredItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-sidebar-border p-3">
          <div className="flex items-center gap-2 rounded-lg bg-sidebar-accent/50 p-3">
            <Shield className="h-5 w-5 text-primary" />
            <div className="text-xs">
              <p className="font-medium">الخطة المجانية</p>
              <p className="text-muted-foreground">ترقية للحصول على المزيد</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
