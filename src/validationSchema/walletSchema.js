import { z } from 'zod';

export const walletSchema = z.object({
  wallet: z.string().min(1, 'المبلغ مطلوب').refine((val) => !isNaN(val), {
    message: 'يجب أن يكون المبلغ رقماً',
  }),
});
