import { z } from 'zod';

export const adminAuthSchema = z.object({
  name: z.string().trim().min(1),
  password: z.string().min(1),
});
