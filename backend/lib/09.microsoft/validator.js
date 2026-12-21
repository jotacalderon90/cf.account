import { z } from 'zod';

export default {
  microsoftoauthcallback: z.object({
    code: z.string().trim(),
  }),
};
