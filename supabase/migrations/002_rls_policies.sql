-- ============================================
-- Helper Functions
-- ============================================

CREATE OR REPLACE FUNCTION get_current_company_id()
RETURNS UUID AS $$
BEGIN
    RETURN NULLIF(current_setting('app.current_company_id', TRUE), '')::UUID;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION check_permission(p_resource VARCHAR, p_action VARCHAR)
RETURNS BOOLEAN AS $$
DECLARE
    v_company_id UUID;
    v_user_id UUID;
    v_role membership_role;
    v_allowed BOOLEAN;
BEGIN
    v_company_id := get_current_company_id();
    v_user_id := auth.uid();
    
    SELECT role INTO v_role
    FROM company_memberships
    WHERE company_id = v_company_id
      AND user_id = v_user_id
      AND status = 'active';
    
    IF v_role IS NULL THEN
        RETURN FALSE;
    END IF;
    
    SELECT allowed INTO v_allowed
    FROM role_permissions
    WHERE role = v_role
      AND resource = p_resource
      AND action = p_action;
    
    RETURN COALESCE(v_allowed, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Enable RLS on all tables
-- ============================================
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Companies Policies
-- ============================================
CREATE POLICY "users_can_view_own_companies" ON companies
    FOR SELECT USING (
        id IN (
            SELECT company_id FROM company_memberships
            WHERE user_id = auth.uid() AND status = 'active'
        )
    );

CREATE POLICY "authenticated_can_create_company" ON companies
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "owners_admins_can_update_company" ON companies
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM company_memberships
            WHERE company_id = companies.id
              AND user_id = auth.uid()
              AND status = 'active'
              AND role IN ('owner', 'admin')
        )
    );

CREATE POLICY "owners_can_delete_company" ON companies
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM company_memberships
            WHERE company_id = companies.id
              AND user_id = auth.uid()
              AND status = 'active'
              AND role = 'owner'
        )
    );

-- ============================================
-- Users Policies
-- ============================================
CREATE POLICY "users_can_view_themselves" ON users
    FOR SELECT USING (id = auth.uid());

CREATE POLICY "users_can_view_company_members" ON users
    FOR SELECT USING (
        id IN (
            SELECT cm.user_id FROM company_memberships cm
            WHERE cm.company_id = get_current_company_id()
              AND cm.status = 'active'
        )
    );

CREATE POLICY "users_can_update_themselves" ON users
    FOR UPDATE USING (id = auth.uid());

CREATE POLICY "authenticated_can_insert_user" ON users
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================
-- Company Memberships Policies
-- ============================================
CREATE POLICY "members_view_company_memberships" ON company_memberships
    FOR SELECT USING (
        company_id IN (
            SELECT cm.company_id FROM company_memberships cm
            WHERE cm.user_id = auth.uid() AND cm.status = 'active'
        )
    );

CREATE POLICY "owners_admins_manage_memberships" ON company_memberships
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM company_memberships cm
            WHERE cm.company_id = company_memberships.company_id
              AND cm.user_id = auth.uid()
              AND cm.status = 'active'
              AND cm.role IN ('owner', 'admin')
        )
    );

CREATE POLICY "owners_admins_update_memberships" ON company_memberships
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM company_memberships cm
            WHERE cm.company_id = company_memberships.company_id
              AND cm.user_id = auth.uid()
              AND cm.status = 'active'
              AND cm.role IN ('owner', 'admin')
        )
    );

CREATE POLICY "owners_admins_delete_memberships" ON company_memberships
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM company_memberships cm
            WHERE cm.company_id = company_memberships.company_id
              AND cm.user_id = auth.uid()
              AND cm.status = 'active'
              AND cm.role IN ('owner', 'admin')
        )
    );

-- ============================================
-- Invitations Policies
-- ============================================
CREATE POLICY "owners_admins_manage_invitations" ON company_invitations
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM company_memberships
            WHERE company_id = company_invitations.company_id
              AND user_id = auth.uid()
              AND status = 'active'
              AND role IN ('owner', 'admin')
        )
    );

CREATE POLICY "users_can_view_own_invitation" ON company_invitations
    FOR SELECT USING (email = (auth.jwt() ->> 'email'));

CREATE POLICY "users_can_accept_own_invitation" ON company_invitations
    FOR UPDATE USING (email = (auth.jwt() ->> 'email'));

-- ============================================
-- Audit Logs Policies (Read-Only for authorized users)
-- ============================================
CREATE POLICY "authorized_view_audit_logs" ON audit_logs
    FOR SELECT USING (
        company_id IN (
            SELECT cm.company_id FROM company_memberships cm
            WHERE cm.user_id = auth.uid()
              AND cm.status = 'active'
              AND cm.role IN ('owner', 'admin', 'developer')
        )
    );

CREATE POLICY "system_insert_audit_logs" ON audit_logs
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================
-- Usage Tracking Policies
-- ============================================
CREATE POLICY "members_view_usage" ON usage_tracking
    FOR SELECT USING (
        company_id IN (
            SELECT cm.company_id FROM company_memberships cm
            WHERE cm.user_id = auth.uid() AND cm.status = 'active'
        )
    );

CREATE POLICY "system_manage_usage" ON usage_tracking
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM company_memberships
            WHERE company_id = usage_tracking.company_id
              AND user_id = auth.uid()
              AND status = 'active'
              AND role IN ('owner', 'admin')
        )
    );

-- ============================================
-- Role Permissions Policies (Read-only for all authenticated)
-- ============================================
CREATE POLICY "authenticated_read_permissions" ON role_permissions
    FOR SELECT USING (auth.uid() IS NOT NULL);
