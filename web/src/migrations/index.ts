import * as migration_20261209_031218_initial from './20261209_031218_initial';
import * as migration_20261214_151539_intros_photo from './20261214_151539_intros_photo';

export const migrations = [
  {
    up: migration_20261209_031218_initial.up,
    down: migration_20261209_031218_initial.down,
    name: '20261209_031218_initial',
  },
  {
    up: migration_20261214_151539_intros_photo.up,
    down: migration_20261214_151539_intros_photo.down,
    name: '20261214_151539_intros_photo'
  },
];
