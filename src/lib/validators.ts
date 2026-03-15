import { z } from 'zod';

export const signupSchema = z.object({
  email: z.string().email('البريد الإلكتروني غير صالح'),
  password: z
    .string()
    .min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل')
    .max(72, 'كلمة المرور يجب أن تكون أقل من 72 حرف'),
  full_name: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل').max(255),
  company_name: z.string().min(2, 'اسم الشركة يجب أن يكون حرفين على الأقل').max(255),
  company_slug: z
    .string()
    .min(2, 'المعرف يجب أن يكون حرفين على الأقل')
    .max(50)
    .regex(/^[a-z0-9-]+$/, 'المعرف يجب أن يحتوي على أحرف صغيرة وأرقام وشرطات فقط'),
});

export const loginSchema = z.object({
  email: z.string().email('البريد الإلكتروني غير صالح'),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
});

export const createCompanySchema = z.object({
  name: z.string().min(2).max(255),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/),
});

export const updateCompanySchema = z.object({
  name: z.string().min(2).max(255).optional(),
  logo_url: z.string().url().optional().nullable(),
  settings: z.record(z.string(), z.unknown()).optional(),
});

export const inviteMemberSchema = z.object({
  email: z.string().email('البريد الإلكتروني غير صالح'),
  role: z.enum(['admin', 'member', 'developer', 'viewer']),
});

export const updateMemberSchema = z.object({
  role: z.enum(['admin', 'member', 'developer', 'viewer']),
});

export const updateProfileSchema = z.object({
  full_name: z.string().min(2).max(255).optional(),
  phone: z.string().max(50).optional().nullable(),
  language: z.string().max(10).optional(),
  timezone: z.string().max(50).optional(),
  avatar_url: z.string().url().optional().nullable(),
});

export const changePasswordSchema = z.object({
  current_password: z.string().min(1, 'كلمة المرور الحالية مطلوبة'),
  new_password: z
    .string()
    .min(8, 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل')
    .max(72),
});

export const auditLogFilterSchema = z.object({
  action: z.enum(['create', 'read', 'update', 'delete', 'login', 'logout', 'invite', 'accept_invite']).optional(),
  resource_type: z.string().optional(),
  user_id: z.string().uuid().optional(),
  from_date: z.string().optional(),
  to_date: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  per_page: z.coerce.number().min(1).max(100).default(20),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type AuditLogFilterInput = z.infer<typeof auditLogFilterSchema>;
