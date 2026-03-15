'use client';

import { useAuth } from '@/components/providers/AuthProvider';
import { hasPermission } from '@/lib/permissions';
import type { PermissionResource, PermissionAction } from '@/types';

export function usePermissions() {
  const { currentMembership } = useAuth();

  const can = (resource: PermissionResource, action: PermissionAction): boolean => {
    if (!currentMembership) return false;
    return hasPermission(currentMembership.role, resource, action);
  };

  const canManage = (resource: PermissionResource): boolean => {
    return can(resource, 'manage');
  };

  const canRead = (resource: PermissionResource): boolean => {
    return can(resource, 'read');
  };

  const isOwner = currentMembership?.role === 'owner';
  const isAdmin = currentMembership?.role === 'admin';
  const isOwnerOrAdmin = isOwner || isAdmin;

  return {
    can,
    canManage,
    canRead,
    isOwner,
    isAdmin,
    isOwnerOrAdmin,
    role: currentMembership?.role || null,
  };
}
