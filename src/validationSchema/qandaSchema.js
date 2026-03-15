import { z } from 'zod';

export const qandaSchema = z.object({
  question: z.string().min(1, 'السؤال مطلوب'),
  answer: z.string().min(1, 'الإجابة مطلوبة'),
});
