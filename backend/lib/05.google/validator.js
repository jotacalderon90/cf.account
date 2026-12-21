import { z } from 'zod';

export default {
  googleoauthcallback: z.object({
    code: z.string().trim(),
  }),
};
