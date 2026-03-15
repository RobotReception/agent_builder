-- ============================================
-- Default Role Permissions Seed
-- ============================================

-- Owner: Full access
INSERT INTO role_permissions (role, resource, action, allowed) VALUES
('owner', 'company', 'manage', TRUE),
('owner', 'company', 'read', TRUE),
('owner', 'members', 'manage', TRUE),
('owner', 'members', 'read', TRUE),
('owner', 'agents', 'manage', TRUE),
('owner', 'agents', 'read', TRUE),
('owner', 'tools', 'manage', TRUE),
('owner', 'tools', 'read', TRUE),
('owner', 'billing', 'manage', TRUE),
('owner', 'billing', 'read', TRUE),
('owner', 'settings', 'manage', TRUE),
('owner', 'settings', 'read', TRUE),
('owner', 'audit_logs', 'read', TRUE);

-- Admin: Everything except billing/company management
INSERT INTO role_permissions (role, resource, action, allowed) VALUES
('admin', 'company', 'read', TRUE),
('admin', 'members', 'manage', TRUE),
('admin', 'members', 'read', TRUE),
('admin', 'agents', 'manage', TRUE),
('admin', 'agents', 'read', TRUE),
('admin', 'tools', 'manage', TRUE),
('admin', 'tools', 'read', TRUE),
('admin', 'billing', 'read', TRUE),
('admin', 'settings', 'manage', TRUE),
('admin', 'settings', 'read', TRUE),
('admin', 'audit_logs', 'read', TRUE);

-- Member: Operational access
INSERT INTO role_permissions (role, resource, action, allowed) VALUES
('member', 'company', 'read', TRUE),
('member', 'members', 'read', TRUE),
('member', 'agents', 'manage', TRUE),
('member', 'agents', 'read', TRUE),
('member', 'tools', 'manage', TRUE),
('member', 'tools', 'read', TRUE),
('member', 'billing', 'read', TRUE),
('member', 'settings', 'read', TRUE);

-- Developer: Technical access
INSERT INTO role_permissions (role, resource, action, allowed) VALUES
('developer', 'company', 'read', TRUE),
('developer', 'agents', 'manage', TRUE),
('developer', 'agents', 'read', TRUE),
('developer', 'tools', 'manage', TRUE),
('developer', 'tools', 'read', TRUE),
('developer', 'audit_logs', 'read', TRUE);

-- Viewer: Read-only
INSERT INTO role_permissions (role, resource, action, allowed) VALUES
('viewer', 'company', 'read', TRUE),
('viewer', 'members', 'read', TRUE),
('viewer', 'agents', 'read', TRUE),
('viewer', 'tools', 'read', TRUE);
