import log from 'cl.jotacalderon.cf.framework/lib/log.js';
import response from 'cl.jotacalderon.cf.framework/lib/response.js';

import constants from './constants.js';
//import validator from './validator.js';
import service from './service.js';

import domain from '../domain.js';

const logger = log(import.meta.filename);

export default {
  mailingSubscritos: async function (req, res) {
    try {
      /*const parseResult = validator.mailingSubscritos.safeParse();

      if (!parseResult.success) {
        logger.error(parseResult);
        response.APIError(req, res, constants.error.validacion);
        return;
      }*/

      const respuesta = await service.mailingSubscritos({
        //...parseResult.data,
        host: domain.getParentDomain(req.headers.host),
      });

      res.send({ data: respuesta });
    } catch (error) {
      logger.error(error, req.headers.host);
      response.APIError(
        req,
        res,
        constants.error.rest.mailingSubscritos + ' ' + constants.error.controlador
      );
    }
  },
};
