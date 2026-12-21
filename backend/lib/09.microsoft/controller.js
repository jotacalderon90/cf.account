import log from 'cl.jotacalderon.cf.framework/lib/log.js';
import response from 'cl.jotacalderon.cf.framework/lib/response.js';

import constants from './constants.js';
import validator from './validator.js';
import service from './service.js';

import session from '../session.js';
import jwt from '../jwt.js';
import domain from '../domain.js';

const logger = log(import.meta.filename);

export default {
  microsoftoauthcallback: async function (req, res) {
    try {
      const parseResult = validator.microsoftoauthcallback.safeParse(req.query);

      if (!parseResult.success) {
        logger.error(parseResult);
        response.renderError(req, res, constants.error.validacion);
        return;
      }

      const userLogged = await service.microsoftoauthcallback({
        ...parseResult.data,
        domain: domain.getParentDomain(req.headers.host),
      });

      const token = jwt.encode(userLogged.hash);

      session.create(req, res, token, userLogged.email, domain.getParentDomain(req.headers.host));

      res.redirect('/');
    } catch (error) {
      logger.error(error, req.headers.host);
      response.renderError(
        req,
        res,
        constants.error.rest.microsoftoauthcallback + ' ' + constants.error.controlador
      );
    }
  },
};
