import log from 'cl.jotacalderon.cf.framework/lib/log.js';

import constants from './constants.js';

import { user } from '../_repository/_.js';

import unsubscribe from '../unsubscribe.js';

const logger = log(import.meta.filename);

export default {
  unsubscribe: async function (input) {
    try {
      const email = unsubscribe.decrypt(input.hash);

      const userByEmail = await user.findByEmail(email, input.host);

      if (userByEmail == null) {
        return constants.error.rest.unsubscribe_notFound;
      }

      const set = {
        notification: false,
      };

      return await user.update(userByEmail.id, set);
    } catch (error) {
      logger.error(error);
      throw new Error(constants.error.rest.unsubscribe + ' ' + constants.error.servicio);
    }
  },
};
