import argon2 from 'argon2';
import crypto from 'crypto';

import log from 'cl.jotacalderon.cf.framework/lib/log.js';

const logger = log(import.meta.filename);

export default {
  isValid: function (plainPassword) {
    const regex = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/;
    return regex.test(plainPassword);
  },

  hash: async function (plainPassword) {
    try {
      const hash = await argon2.hash(plainPassword, {
        type: argon2.argon2id,
        memoryCost: 2048 * 64, // 64 MB
        timeCost: 3, // iteraciones
        parallelism: 4, // threads
      });

      return hash;
    } catch (error) {
      const myError = 'Error al hashear password';
      logger.error(myError);
      logger.error(error);
      throw new Error(myError);
    }
  },

  verify: async function (plainPassword, hashedPassword) {
    try {
      return await argon2.verify(hashedPassword, plainPassword);
    } catch (error) {
      const myError = 'Error al verificar password';
      logger.error(myError);
      logger.error(error);
      throw new Error(myError);
    }
  },

  random: function () {
    return crypto.randomBytes(18).toString('base64url');
  },
};
