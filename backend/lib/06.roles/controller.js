import log from 'cl.jotacalderon.cf.framework/lib/log.js';
import response from 'cl.jotacalderon.cf.framework/lib/response.js';

import constants from './constants.js';
import validator from './validator.js';
import service from './service.js';

import domain from '../domain.js';

const logger = log(import.meta.filename);

export default {
  total: async function (req, res) {
    try {
      const data = await service.total(domain.getParentDomain(req.headers.host));

      res.send({ data: data });
    } catch (error) {
      logger.error(error, req.headers.host);
      response.APIError(req, res, constants.error.rest.total + ' ' + constants.error.controlador);
    }
  },

  collection: async function (req, res) {
    try {
      const data = await service.collection(domain.getParentDomain(req.headers.host));

      res.send({ data: data });
    } catch (error) {
      logger.error(error, req.headers.host);
      response.APIError(
        req,
        res,
        constants.error.rest.collection + ' ' + constants.error.controlador
      );
    }
  },

  create: async function (req, res) {
    try {
      const parseResult = validator.create.safeParse(req.body);

      if (!parseResult.success) {
        logger.error(parseResult);
        response.APIError(req, res, constants.error.validacion);
        return;
      }

      await service.create({
        ...parseResult.data,
        host: domain.getParentDomain(req.headers.host),
      });

      response.APISuccess(res);
    } catch (error) {
      logger.error(error, req.headers.host);
      response.APIError(req, res, constants.error.rest.create + ' ' + constants.error.controlador);
    }
  },

  read: async function (req, res) {
    try {
      const respuesta = await service.read({
        id: req.params.id,
        host: domain.getParentDomain(req.headers.host),
      });

      res.send({ data: respuesta });
    } catch (error) {
      logger.error(error, req.headers.host);
      response.APIError(req, res, constants.error.rest.read + ' ' + constants.error.controlador);
    }
  },

  update: async function (req, res) {
    try {
      const parseResult = validator.update.safeParse(req.body);

      if (!parseResult.success) {
        logger.error(parseResult);
        response.APIError(req, res, constants.error.validacion);
        return;
      }

      await service.update(req.params.id, {
        ...parseResult.data,
        host: domain.getParentDomain(req.headers.host),
      });

      response.APISuccess(res);
    } catch (error) {
      logger.error(error, req.headers.host);
      response.APIError(req, res, constants.error.rest.update + ' ' + constants.error.controlador);
    }
  },

  delete: async function (req, res) {
    try {
      await service.delete({
        id: req.params.id,
        host: domain.getParentDomain(req.headers.host),
      });

      response.APISuccess(res);
    } catch (error) {
      logger.error(error, req.headers.host);
      response.APIError(req, res, constants.error.rest.delete + ' ' + constants.error.controlador);
    }
  },
};
