import crypto from 'crypto';
import { ConfidentialClientApplication } from '@azure/msal-node';

import log from 'cl.jotacalderon.cf.framework/lib/log.js';
import request from 'cl.jotacalderon.cf.framework/lib/request.js';
import redis from 'cl.jotacalderon.cf.framework/lib/redis.js';

const logger = log(import.meta.filename);

const apiBase = '/api/integration';

const pathConfig = '/archivosprivados/configuraciones/microsoft-oauth2.json';
const pathEncoded = Buffer.from(pathConfig, 'utf8').toString('base64');

const getBaseURL = function (domain) {
  if (process.env.NODE_ENV === 'production' && process.env.FRONT_MULTIDOMAIN === '1') {
    return 'https://archivosprivados.' + domain;
  } else {
    return process.env.HOST_ARCHIVOSPRIVADOS;
  }
};

const getOptions = function (domain) {
  return {
    headers: {
      'user-agent': 'cf.account',
      origin: 'account.' + domain,
    },
  };
};

const SCOPES = ['openid', 'profile', 'email', 'User.Read'];

// Cache de instancias MSAL por credenciales (multitenant: una por dominio/config)
const clients = new Map();

export default {
  getConfig: async function (domain) {
    try {
      const cacheKey = crypto
        .createHash('md5')
        .update('microsoftoauth2' + domain)
        .digest('hex');

      if (redis.client) {
        const cached = await redis.get(cacheKey);
        if (cached) return cached;
      }

      const baseURL = getBaseURL(domain);
      const options = getOptions(domain);

      // 1. Verificar existencia
      const existsResponse = await request.get(
        `${baseURL}${apiBase}/exists/${pathEncoded}`,
        options
      );

      logger.info(existsResponse);

      if (existsResponse?.data?.statusCode !== 200) {
        throw new Error(existsResponse);
      }

      const existsJson = JSON.parse(existsResponse.data.body);

      if (existsJson.data !== true) {
        logger.info(`${baseURL} no contiene configuración oauth2`);
        return null;
      }

      // 2. Solo si existe, obtener el contenido
      const contentResponse = await request.get(`${baseURL}${apiBase}/get/${pathEncoded}`, options);

      logger.info(contentResponse);

      if (contentResponse.data.statusCode === 200) {
        const json = JSON.parse(contentResponse.data.body);

        if (redis.client) {
          redis.set(cacheKey, json, 60 * 60 * 24); //ttl=1seg - 24h
        }

        return json;
      }

      return null;
    } catch (error) {
      logger.error(error);
    }

    return null;
  },

  getConnection: function (config) {
    try {
      const tenant = config.web.tenant_id || 'common';

      const key = crypto
        .createHash('md5')
        .update([config.web.client_id, tenant, config.web.client_secret].join('|'))
        .digest('hex');

      if (clients.has(key)) return clients.get(key);

      const cca = new ConfidentialClientApplication({
        auth: {
          clientId: config.web.client_id,
          authority: `https://login.microsoftonline.com/${tenant}`,
          clientSecret: config.web.client_secret,
        },
      });

      clients.set(key, cca);
      return cca;
    } catch (error) {
      logger.error(typeof config);
      logger.error(config);
      logger.error(error);
      throw new Error(error);
    }
  },

  getURL: async function (domain, state) {
    try {
      const config = await this.getConfig(domain);
      if (config === null) {
        return null;
      }

      const cca = this.getConnection(config);

      return await cca.getAuthCodeUrl({
        scopes: SCOPES,
        redirectUri: config.web.redirect_uris[0],
        prompt: 'select_account',
        ...(state ? { state } : {}),
      });
    } catch (error) {
      logger.error(error);
      logger.error(domain);
    }

    return '';
  },

  getUserInfo: async function (domain, code) {
    const config = await this.getConfig(domain);
    if (config === null) {
      return null;
    }

    const cca = this.getConnection(config);

    const result = await cca.acquireTokenByCode({
      code,
      scopes: SCOPES,
      redirectUri: config.web.redirect_uris[0], // debe ser idéntico al de getURL
    });

    const c = result.idTokenClaims || {};

    return {
      // Identificador estable: usa esto, no el email, para vincular cuentas
      sub: c.tid && c.oid ? `${c.tid}.${c.oid}` : c.sub,
      oid: c.oid,
      tid: c.tid,
      email: c.email || c.preferred_username || null,
      name: c.name || null,
      given_name: c.given_name || null,
      family_name: c.family_name || null,
      claims: c, // payload completo por si lo necesitas
    };
  },
};
