import controlador from './lib/07.external/controller.js';

export default {
  /**
   * @swagger
   * /api/mailing/subscritos:
   *   get:
   *     tags:
   *       - External
   *     summary: Obtener mail de usuarios subscritos
   *     description: Obtiene mail de usuarios subscritos
   *     x-roles: ['root', 'admin', 'mailing']
   *     responses:
   *       200:
   *         description: OK
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *       401:
   *         description: No autenticado
   */
  //@route('/api/mailing/subscritos')
  //@method(['get'])
  //@roles(['root', 'admin', 'mailing'])
  mailingSubscritos: controlador.mailingSubscritos,
};
