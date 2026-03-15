import { z } from "zod";

export const notificationsSchema = z.object({
  title: z.string().min(1, "العنوان مطلوب"),
  body: z.string().min(1, "النص مطلوب"),
  target: z.enum(["clients", "drivers"], {
    errorMap: () => ({
      message: "يجب اختيار الهدف",
    }),
  }),
});