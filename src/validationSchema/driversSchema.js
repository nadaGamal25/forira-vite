import { z } from 'zod';

// Driver update schema
export const driverUpdateSchema = z.object({
  name: z.string().min(2, 'يجب أن يكون الاسم على الأقل حرفين'),
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  phone: z.string().min(10, 'يجب أن يكون رقم الهاتف صحيحاً'),
  description: z.string().optional(),
  dateOfBirth: z.string().optional(),
  position: z.string().optional(),
  address: z.string().optional(),
  urlLocation: z.string().url().optional().or(z.literal('')),
  positionLocation: z.string().optional(),
  categoryId: z.string().optional(),
  vehicleNumber: z.string().optional(),
  vehicleColor: z.string().optional(),
  vehicleType: z.string().optional(),
});

// Driver notification schema
export const driverNotificationSchema = z.object({
  title: z.string().min(2, 'يجب إدخال عنوان الإشعار'),
  body: z.string().min(5, 'يجب إدخال نص الإشعار'),
});
