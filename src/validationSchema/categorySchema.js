import * as zod from "zod";

export const categorySchema = zod.object({
  name: zod.string()
    .nonempty("اسم الفئة مطلوب")
    .min(2, "يجب أن يكون اسم الفئة من 2 أحرف على الأقل")
    .max(100, "يجب ألا يتجاوز اسم الفئة 100 حرف"),
});
