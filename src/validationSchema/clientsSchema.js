import { z } from "zod";

export const clientSchema = z.object({
  name: z.string().min(2, "الاسم يجب أن يكون 2 حروف على الأقل"),
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  phone: z.string().regex(/^\d{10,}$/, "رقم الهاتف يجب أن يكون 10 أرقام على الأقل"),
  address: z.string().optional(),
  position: z.string().optional(),
  description: z.string().optional(),
  dateOfBirth: z.string().optional(),
  urlLocation: z.string().url().optional().or(z.literal("")),
});

export const notificationSchema = z.object({
  title: z.string().min(3, "العنوان يجب أن يكون 3 أحرف على الأقل"),
  body: z.string().min(5, "الرسالة يجب أن تكون 5 أحرف على الأقل"),
});
