-- ============================================
-- Trigger: Auto-create Owner membership on company creation
-- ============================================
CREATE OR REPLACE FUNCTION create_company_owner_membership()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO company_memberships (company_id, user_id, role, status, joined_at)
    VALUES (NEW.id, auth.uid(), 'owner', 'active', NOW());
    
    INSERT INTO audit_logs (company_id, user_id, action, resource_type, resource_id, new_values)
    VALUES (NEW.id, auth.uid(), 'create', 'company', NEW.id, row_to_json(NEW));
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_create_company_owner
    AFTER INSERT ON companies
    FOR EACH ROW
    EXECUTE FUNCTION create_company_owner_membership();

-- ============================================
-- Trigger: Auto-update updated_at
-- ============================================
CREATE TRIGGER trigger_update_companies_updated_at
    BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_memberships_updated_at
    BEFORE UPDATE ON company_memberships
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_usage_updated_at
    BEFORE UPDATE ON usage_tracking
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Trigger: Audit log on membership changes
-- ============================================
CREATE OR REPLACE FUNCTION log_membership_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (company_id, user_id, action, resource_type, resource_id, new_values)
        VALUES (NEW.company_id, auth.uid(), 'create', 'membership', NEW.id, row_to_json(NEW));
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_logs (company_id, user_id, action, resource_type, resource_id, old_values, new_values)
        VALUES (NEW.company_id, auth.uid(), 'update', 'membership', NEW.id, row_to_json(OLD), row_to_json(NEW));
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_logs (company_id, user_id, action, resource_type, resource_id, old_values)
        VALUES (OLD.company_id, auth.uid(), 'delete', 'membership', OLD.id, row_to_json(OLD));
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_log_membership_changes
    AFTER INSERT OR UPDATE OR DELETE ON company_memberships
    FOR EACH ROW EXECUTE FUNCTION log_membership_changes();

-- ============================================
-- Function: Create user profile from auth.users
-- ============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
        COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', '')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();
