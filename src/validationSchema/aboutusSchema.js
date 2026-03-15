import { z } from "zod";

export const aboutusSchema = z.object({
  about: z.string().min(1, "معلومات التطبيق مطلوبة"),
});