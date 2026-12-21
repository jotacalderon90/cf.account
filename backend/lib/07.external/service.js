import log from 'cl.jotacalderon.cf.framework/lib/log.js';

import constants from './constants.js';

import { user } from '../_repository/_.js';

const logger = log(import.meta.filename);

export default {
  mailingSubscritos: async function (input) {
    try {
      return await user.mailingSubscritos(input.host);
    } catch (error) {
      logger.error(error);
      throw new Error(constants.error.rest.mailingSubscritos + ' ' + constants.error.servicio);
    }
  },
};
