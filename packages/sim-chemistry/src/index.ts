import type { Plugin } from '@simbook/sim-core';
import { titration } from './titration.js';

export { titration };

export const chemistryPlugin: Plugin = { id: 'chemistry', models: [titration] };
