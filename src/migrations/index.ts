import * as migration_20261128_140607_initial from './20261128_140607_initial';
import * as migration_20261130_180823_consent_and_import from './20261130_180823_consent_and_import';

export const migrations = [
  {
    up: migration_20261128_140607_initial.up,
    down: migration_20261128_140607_initial.down,
    name: '20261128_140607_initial',
  },
  {
    up: migration_20261130_180823_consent_and_import.up,
    down: migration_20261130_180823_consent_and_import.down,
    name: '20261130_180823_consent_and_import'
  },
];
