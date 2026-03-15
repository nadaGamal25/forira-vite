import { z } from "zod";

export const socialmediaSchema = z.object({
  phone: z.string().min(1, "رقم الهاتف مطلوب")
  .regex(/^[0-9]{11}$/, "Phone must be a 11-digit number"),
  email: z.string().min(1, "البريد الإلكتروني مطلوب")
    .regex(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/, "Email in invalid"),
  pages: z.record(z.string()).optional(),
});