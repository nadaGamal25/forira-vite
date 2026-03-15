import { z } from "zod";

export const villageSchema = z.object({
  name: z.string().min(1, "اسم القرية مطلوب"),
});
