// ============================================
// Multi-Tenant SaaS Platform - TypeScript Types
// ============================================

// Enums
export type CompanyStatus = 'active' | 'suspended' | 'deleted' | 'trial';
export type CompanyPlan = 'free' | 'starter' | 'professional' | 'enterprise';
export type UserStatus = 'active' | 'inactive' | 'suspended' | 'deleted';
export type MembershipRole = 'owner' | 'admin' | 'member' | 'developer' | 'viewer';
export type MembershipStatus = 'active' | 'pending' | 'suspended' | 'revoked';
export type AuditAction = 'create' | 'read' | 'update' | 'delete' | 'login' | 'logout' | 'invite' | 'accept_invite';
export type InvitationStatus = 'pending' | 'accepted' | 'expired' | 'cancelled';

// Resource & Action types for permissions
export type PermissionResource = 'company' | 'members' | 'agents' | 'tools' | 'billing' | 'settings' | 'audit_logs' | 'api_keys';
export type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'manage';

// ============================================
// Database Models
// ============================================

export interface Company {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  status: CompanyStatus;
  plan: CompanyPlan;
  max_agents: number;
  max_tools: number;
  max_monthly_tokens: number;
  trial_ends_at: string | null;
  subscription_ends_at: string | null;
  settings: Record<string, unknown>;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  status: UserStatus;
  last_login_at: string | null;
  last_active_at: string | null;
  language: string;
  timezone: string;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CompanyMembership {
  id: string;
  company_id: string;
  user_id: string;
  role: MembershipRole;
  status: MembershipStatus;
  invited_by: string | null;
  invited_at: string | null;
  joined_at: string | null;
  permissions: string[];
  created_at: string;
  updated_at: string;
}

export interface CompanyInvitation {
  id: string;
  company_id: string;
  email: string;
  role: MembershipRole;
  token: string;
  status: InvitationStatus;
  invited_by: string | null;
  invited_at: string;
  expires_at: string;
  accepted_at: string | null;
  metadata: Record<string, unknown>;
}

export interface RolePermission {
  id: string;
  role: MembershipRole;
  resource: string;
  action: string;
  allowed: boolean;
}

export interface AuditLog {
  id: string;
  company_id: string;
  user_id: string | null;
  action: AuditAction;
  resource_type: string;
  resource_id: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface UsageTracking {
  id: string;
  company_id: string;
  period_start: string;
  period_end: string;
  agents_count: number;
  tools_count: number;
  tokens_used: number;
  api_calls_count: number;
  max_agents: number | null;
  max_tools: number | null;
  max_tokens: number | null;
  max_api_calls: number | null;
  created_at: string;
  updated_at: string;
}

// ============================================
// Extended / Joined types
// ============================================

export interface MemberWithUser extends CompanyMembership {
  user: User;
}

export interface MemberWithCompany extends CompanyMembership {
  company: Company;
}

export interface InvitationWithCompany extends CompanyInvitation {
  company: Company;
}

export interface AuditLogWithUser extends AuditLog {
  user: User | null;
}

// ============================================
// API Request/Response types
// ============================================

export interface SignupRequest {
  email: string;
  password: string;
  full_name: string;
  company_name: string;
  company_slug: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateCompanyRequest {
  name: string;
  slug: string;
}

export interface UpdateCompanyRequest {
  name?: string;
  logo_url?: string;
  settings?: Record<string, unknown>;
}

export interface InviteMemberRequest {
  email: string;
  role: MembershipRole;
}

export interface UpdateMemberRequest {
  role: MembershipRole;
}

export interface UpdateProfileRequest {
  full_name?: string;
  phone?: string;
  language?: string;
  timezone?: string;
  avatar_url?: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

// ============================================
// API Response types
// ============================================

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// ============================================
// Plan Limits
// ============================================

export interface PlanLimits {
  max_agents: number;
  max_tools: number;
  max_tokens: number;
  max_members: number;
}

export const PLAN_LIMITS: Record<CompanyPlan, PlanLimits> = {
  free: { max_agents: 5, max_tools: 10, max_tokens: 100000, max_members: 3 },
  starter: { max_agents: 10, max_tools: 25, max_tokens: 500000, max_members: 10 },
  professional: { max_agents: 50, max_tools: 100, max_tokens: 2000000, max_members: 50 },
  enterprise: { max_agents: 999999, max_tools: 999999, max_tokens: 999999999, max_members: 999999 },
};

// Role display names (Arabic)
export const ROLE_LABELS: Record<MembershipRole, string> = {
  owner: 'مالك',
  admin: 'مدير',
  member: 'عضو',
  developer: 'مطور',
  viewer: 'مشاهد',
};

export const STATUS_LABELS: Record<string, string> = {
  active: 'نشط',
  inactive: 'غير نشط',
  suspended: 'معلق',
  deleted: 'محذوف',
  trial: 'تجريبي',
  pending: 'معلق',
  revoked: 'ملغي',
  accepted: 'مقبول',
  expired: 'منتهي',
  cancelled: 'ملغي',
};

export const PLAN_LABELS: Record<CompanyPlan, string> = {
  free: 'مجاني',
  starter: 'أساسي',
  professional: 'احترافي',
  enterprise: 'مؤسسي',
};
