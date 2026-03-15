import type { MembershipRole, PermissionResource, PermissionAction } from '@/types';

// Permission matrix - defines what each role can do
export const PERMISSION_MATRIX: Record<MembershipRole, Record<string, string[]>> = {
  owner: {
    company: ['read', 'manage'],
    members: ['read', 'manage'],
    agents: ['read', 'manage'],
    tools: ['read', 'manage'],
    billing: ['read', 'manage'],
    settings: ['read', 'manage'],
    audit_logs: ['read'],
  },
  admin: {
    company: ['read'],
    members: ['read', 'manage'],
    agents: ['read', 'manage'],
    tools: ['read', 'manage'],
    billing: ['read'],
    settings: ['read', 'manage'],
    audit_logs: ['read'],
  },
  member: {
    company: ['read'],
    members: ['read'],
    agents: ['read', 'manage'],
    tools: ['read', 'manage'],
    billing: ['read'],
    settings: ['read'],
  },
  developer: {
    company: ['read'],
    agents: ['read', 'manage'],
    tools: ['read', 'manage'],
    audit_logs: ['read'],
  },
  viewer: {
    company: ['read'],
    members: ['read'],
    agents: ['read'],
    tools: ['read'],
  },
};

export function hasPermission(
  role: MembershipRole,
  resource: PermissionResource,
  action: PermissionAction
): boolean {
  const rolePermissions = PERMISSION_MATRIX[role];
  if (!rolePermissions) return false;

  const resourcePermissions = rolePermissions[resource];
  if (!resourcePermissions) return false;

  // 'manage' includes all CRUD actions
  if (resourcePermissions.includes('manage')) return true;
  
  return resourcePermissions.includes(action);
}

export function canManageMembers(role: MembershipRole): boolean {
  return hasPermission(role, 'members', 'manage');
}

export function canManageCompany(role: MembershipRole): boolean {
  return hasPermission(role, 'company', 'manage');
}

export function canViewAuditLogs(role: MembershipRole): boolean {
  return hasPermission(role, 'audit_logs', 'read');
}

export function canManageBilling(role: MembershipRole): boolean {
  return hasPermission(role, 'billing', 'manage');
}

export function canInviteMembers(role: MembershipRole): boolean {
  return role === 'owner' || role === 'admin';
}

// Get all resources a role has access to
export function getAccessibleResources(role: MembershipRole): string[] {
  return Object.keys(PERMISSION_MATRIX[role] || {});
}

// Role hierarchy for comparison
const ROLE_HIERARCHY: Record<MembershipRole, number> = {
  owner: 5,
  admin: 4,
  developer: 3,
  member: 2,
  viewer: 1,
};

export function isRoleHigherOrEqual(
  role: MembershipRole,
  thanRole: MembershipRole
): boolean {
  return ROLE_HIERARCHY[role] >= ROLE_HIERARCHY[thanRole];
}

export function canAssignRole(
  assignerRole: MembershipRole,
  targetRole: MembershipRole
): boolean {
  // Can only assign roles lower than own
  return ROLE_HIERARCHY[assignerRole] > ROLE_HIERARCHY[targetRole];
}
