import mongo from './mongo/index.js';
import oracle from './oracle/index.js';

const motores = { mongo, oracle };
const motor = process.env.DB_MOTOR;

if (!motores[motor]) {
  console.error('Motor de BD inválido');
  process.exit(1);
}

export const { role, user } = motores[motor];
