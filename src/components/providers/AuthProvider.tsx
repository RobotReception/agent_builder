'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { createClient } from '@/lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { User, Company, CompanyMembership } from '@/types';

interface AuthContextType {
  user: SupabaseUser | null;
  profile: User | null;
  currentCompany: Company | null;
  currentMembership: CompanyMembership | null;
  companies: Company[];
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  switchCompany: (companyId: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  currentCompany: null,
  currentMembership: null,
  companies: [],
  isLoading: true,
  refreshUser: async () => {},
  switchCompany: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [currentMembership, setCurrentMembership] = useState<CompanyMembership | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  const fetchUserData = async (supabaseUser: SupabaseUser) => {
    try {
      // Fetch user profile
      const { data: userProfile } = await supabase
        .from('users')
        .select('*')
        .eq('id', supabaseUser.id)
        .single();

      setProfile(userProfile);

      // Fetch memberships with companies
      const { data: memberships } = await supabase
        .from('company_memberships')
        .select('*, company:companies(*)')
        .eq('user_id', supabaseUser.id)
        .eq('status', 'active');

      if (memberships && memberships.length > 0) {
        const userCompanies = memberships
          .map((m: CompanyMembership & { company: Company }) => m.company)
          .filter(Boolean);
        setCompanies(userCompanies);

        // Get current company from cookie
        const currentCompanyId = document.cookie
          .split('; ')
          .find(row => row.startsWith('current_company_id='))
          ?.split('=')[1];

        const activeCompany = currentCompanyId
          ? userCompanies.find((c: Company) => c.id === currentCompanyId) || userCompanies[0]
          : userCompanies[0];

        if (activeCompany) {
          setCurrentCompany(activeCompany);
          document.cookie = `current_company_id=${activeCompany.id}; path=/; max-age=31536000; SameSite=Lax`;
          
          const membership = memberships.find(
            (m: CompanyMembership) => m.company_id === activeCompany.id
          );
          setCurrentMembership(membership || null);
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { user: supabaseUser } } = await supabase.auth.getUser();
        setUser(supabaseUser);
        if (supabaseUser) {
          await fetchUserData(supabaseUser);
        }
      } catch {
        // Not authenticated
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const supabaseUser = session?.user ?? null;
        setUser(supabaseUser);
        if (supabaseUser) {
          await fetchUserData(supabaseUser);
        } else {
          setProfile(null);
          setCurrentCompany(null);
          setCurrentMembership(null);
          setCompanies([]);
        }
        setIsLoading(false);
      }
    );

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshUser = async () => {
    if (user) {
      await fetchUserData(user);
    }
  };

  const switchCompany = async (companyId: string) => {
    const company = companies.find(c => c.id === companyId);
    if (company) {
      setCurrentCompany(company);
      document.cookie = `current_company_id=${companyId}; path=/; max-age=31536000; SameSite=Lax`;

      // Refresh membership for new company
      const { data: membership } = await supabase
        .from('company_memberships')
        .select('*')
        .eq('company_id', companyId)
        .eq('user_id', user?.id)
        .eq('status', 'active')
        .single();

      setCurrentMembership(membership);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    document.cookie = 'current_company_id=; path=/; max-age=0';
    setUser(null);
    setProfile(null);
    setCurrentCompany(null);
    setCurrentMembership(null);
    setCompanies([]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        currentCompany,
        currentMembership,
        companies,
        isLoading,
        refreshUser,
        switchCompany,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
