import type { CompanyPlan } from '@/types';
import { PLAN_LIMITS } from '@/types';

export function getPlanLimits(plan: CompanyPlan) {
  return PLAN_LIMITS[plan];
}

export function isWithinLimit(current: number, limit: number): boolean {
  // Enterprise = unlimited
  if (limit >= 999999) return true;
  return current < limit;
}

export function getUsagePercentage(current: number, limit: number): number {
  if (limit >= 999999) return 0;
  if (limit === 0) return 100;
  return Math.min(Math.round((current / limit) * 100), 100);
}

export function getUsageStatus(percentage: number): 'normal' | 'warning' | 'critical' | 'exceeded' {
  if (percentage >= 100) return 'exceeded';
  if (percentage >= 90) return 'critical';
  if (percentage >= 80) return 'warning';
  return 'normal';
}

export function formatTokenCount(tokens: number): string {
  if (tokens >= 1000000) return `${(tokens / 1000000).toFixed(1)}M`;
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(0)}K`;
  return tokens.toString();
}
