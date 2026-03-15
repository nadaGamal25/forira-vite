import { z } from "zod";

export const orderSchema = z.object({
  clientName: z.string().min(2, "اسم العميل مطلوب"),
  clientPhone: z.string().min(5, "رقم الهاتف مطلوب"),
  clientPosition: z.string().min(1, "منطقة العميل مطلوبة"),
  clientAddress: z.string().min(3, "عنوان العميل مطلوب"),
  recieverName: z.string().min(2, "اسم المستقبل مطلوب"),
  recieverPhone: z.string().min(5, "رقم هاتف المستقبل مطلوب"),
  recieverPosition: z.string().min(1, "منطقة المستقبل مطلوبة"),
  recieverAddress: z.string().min(3, "عنوان المستقبل مطلوب"),
  price: z.string().min(1, "السعر مطلوب"),
  nums: z.string().min(1, "العدد مطلوب"),
  type: z.string().min(1, "النوع مطلوب"),
  deliveryType: z.string().min(1, "نوع التوصيل مطلوب"),
  goDate: z.string().min(1, "التاريخ مطلوب"),
  goTime: z.string().min(1, "الوقت مطلوب"),
  waitingTime: z.string().optional(),
  payType: z.string().optional(),
  notes: z.string().optional(),
  isTips: z.boolean().optional(),
});
