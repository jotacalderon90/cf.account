import controlador from './lib/08.unsubscribe/controller.js';

export default {
  /**
   * @swagger
   * /unsubscribe/{hash}:
   *   get:
   *     tags:
   *       - Usuarios
   *     summary: desactivar notificaciones por correo de un usuario
   *     description: desactivar notificaciones por correo de un usuario
   *     responses:
   *       200:
   *         description: Respuesta en HTML
   *         content:
   *           text/html:
   *             schema:
   *               type: string
   */
  //@route('/unsubscribe/:hash')
  //@method(['get'])
  unsubscribe: controlador.unsubscribe,
};
