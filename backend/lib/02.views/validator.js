import { z } from 'zod';

export default {
  renderRecovery: z.object({
    hash: z.string().trim(),
  }),
};
