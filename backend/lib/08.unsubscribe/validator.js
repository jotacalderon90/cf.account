import { z } from 'zod';

export default {
  unsubscribe: z.object({
    hash: z.string(),
  }),
};
