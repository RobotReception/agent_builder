import type { AuditAction } from '@/types';

interface AuditLogEntry {
  company_id: string;
  user_id: string;
  action: AuditAction;
  resource_type: string;
  resource_id?: string;
  old_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
  ip_address?: string | null;
  user_agent?: string | null;
}

export function createAuditEntry(params: AuditLogEntry) {
  return {
    company_id: params.company_id,
    user_id: params.user_id,
    action: params.action,
    resource_type: params.resource_type,
    resource_id: params.resource_id || null,
    old_values: params.old_values || null,
    new_values: params.new_values || null,
    ip_address: params.ip_address || null,
    user_agent: params.user_agent || null,
  };
}

export function getClientInfo(request: Request) {
  return {
    ip_address: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || null,
    user_agent: request.headers.get('user-agent') || null,
  };
}
