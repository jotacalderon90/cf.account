import log from 'cl.jotacalderon.cf.framework/lib/log.js';
import response from 'cl.jotacalderon.cf.framework/lib/response.js';

import constants from './constants.js';
import validator from './validator.js';
import service from './service.js';

import domain from '../domain.js';

const logger = log(import.meta.filename);

export default {
  unsubscribe: async function (req, res) {
    try {
      const parseResult = validator.unsubscribe.safeParse(req.params);

      if (!parseResult.success) {
        logger.error(parseResult);
        response.renderError(req, res, constants.error.validacion);
        return;
      }

      const unsubscribe = await service.unsubscribe({
        ...parseResult.data,
        host: domain.getParentDomain(req.headers.host),
      });

      if (typeof unsubscribe === 'string') {
        throw new Error(unsubscribe);
      }

      response.renderMessage(
        req,
        res,
        200,
        ':(',
        'Se ha eliminado su subscripción de manera correcta',
        'success'
      );
    } catch (error) {
      logger.error(error, req.headers.host);
      response.renderError(
        req,
        res,
        constants.error.rest.unsubscribe + ' ' + constants.error.controlador
      );
    }
  },
};
