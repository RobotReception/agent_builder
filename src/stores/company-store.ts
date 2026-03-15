import { create } from 'zustand';
import type { Company, CompanyMembership } from '@/types';

interface CompanyStore {
  currentCompany: Company | null;
  currentMembership: CompanyMembership | null;
  companies: Company[];
  setCurrentCompany: (company: Company | null) => void;
  setCurrentMembership: (membership: CompanyMembership | null) => void;
  setCompanies: (companies: Company[]) => void;
  clearCompany: () => void;
}

export const useCompanyStore = create<CompanyStore>((set) => ({
  currentCompany: null,
  currentMembership: null,
  companies: [],
  setCurrentCompany: (company) => set({ currentCompany: company }),
  setCurrentMembership: (membership) => set({ currentMembership: membership }),
  setCompanies: (companies) => set({ companies }),
  clearCompany: () => set({ currentCompany: null, currentMembership: null, companies: [] }),
}));
