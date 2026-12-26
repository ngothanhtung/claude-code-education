import type { Plugin } from '@simbook/sim-core';
import { circuit } from './circuit.js';
import { fallingBody } from './falling-body.js';
import { pendulum } from './pendulum.js';
import { resistorsInParallel, resistorsInSeries } from './two-resistors.js';

export { circuit, fallingBody, pendulum, resistorsInParallel, resistorsInSeries };

export const physicsPlugin: Plugin = {
  id: 'physics',
  models: [fallingBody, pendulum, resistorsInSeries, resistorsInParallel, circuit],
};
