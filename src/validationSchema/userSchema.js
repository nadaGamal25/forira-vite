import { z } from "zod";

export const userSchema = z
  .object({
    name: z
      .string()
      .min(3, "الاسم يجب أن يكون 3 أحرف على الأقل")
      .max(50, "الاسم يجب ألا يتجاوز 50 حرف"),
    email: z.string().email("البريد الإلكتروني غير صحيح"),
    phone: z.string().min(10, "رقم الهاتف يجب أن يكون 10 أرقام على الأقل"),
    password: z
      .string()
      .min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل")
      .regex(/[A-Z]/, "كلمة المرور يجب أن تحتوي على حرف كبير")
      .regex(/[0-9]/, "كلمة المرور يجب أن تحتوي على رقم"),
    confirmPassword: z.string(),
    dateOfBirth: z.string().min(1, "تاريخ الميلاد مطلوب"),
    address: z.string().min(3, "العنوان مطلوب"),
    position: z.string().min(1, "المنطقة مطلوبة"),
    // village: z.string().min(1, "القرية مطلوبة"),
    role: z.enum(["client", "driver"], "الدور مطلوب"),
    categoryId: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "كلمات المرور غير متطابقة",
    path: ["confirmPassword"],
  });
