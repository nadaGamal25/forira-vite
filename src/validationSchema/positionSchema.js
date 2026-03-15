import { z } from "zod";

export const positionSchema = z.object({
  name: z.string().min(1, "اسم المنطقة مطلوب"),
});
