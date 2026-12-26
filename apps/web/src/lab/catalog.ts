import { loadAssemblyExperiment, loadExperiment, ModelRegistry } from '@simbook/sim-core';
import { chemistryPlugin } from '@simbook/sim-chemistry';
import { physicsPlugin } from '@simbook/sim-physics';
import chuanDoGiamAn from './experiments/chuan-do-giam-an.json';
import conLacDon from './experiments/con-lac-don.json';
import dienTroSongSong from './experiments/dien-tro-song-song.json';
import machDen from './experiments/mach-den.json';
import machTuNoi from './experiments/mach-tu-noi.json';
import roiCoLucCan from './experiments/roi-co-luc-can.json';
import roiTuDo from './experiments/roi-tu-do.json';

const registry = new ModelRegistry().use(physicsPlugin).use(chemistryPlugin);

export const CIRCUITS = [machDen, machTuNoi].map((json) => loadAssemblyExperiment(json, registry));

/** Thí nghiệm của các phòng thí nghiệm ảo, theo slug trong lib/labs.ts */
export const LAB_EXPERIMENTS = [...CIRCUITS, loadExperiment(chuanDoGiamAn, registry)];

/** Thí nghiệm khai báo bằng JSON; file sai thì báo lỗi ngay khi build */
export const EXPERIMENTS = [
  ...[roiTuDo, roiCoLucCan, conLacDon, dienTroSongSong].map((json) => loadExperiment(json, registry)),
  ...CIRCUITS,
];
