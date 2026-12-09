import * as migration_20261209_031218_initial from './20261209_031218_initial';

export const migrations = [
  {
    up: migration_20261209_031218_initial.up,
    down: migration_20261209_031218_initial.down,
    name: '20261209_031218_initial'
  },
];
