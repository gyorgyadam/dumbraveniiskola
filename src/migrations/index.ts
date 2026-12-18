import * as migration_20261128_140607_initial from './20261128_140607_initial';
import * as migration_20261130_180823_consent_and_import from './20261130_180823_consent_and_import';
import * as migration_20261130_182136_quote_video_stats_blocks from './20261130_182136_quote_video_stats_blocks';
import * as migration_20261206_093128_donation_block from './20261206_093128_donation_block';
import * as migration_20261206_094908_donation_banki_adatok from './20261206_094908_donation_banki_adatok';
import * as migration_20261218_131628_video_facebook_feltoltes from './20261218_131628_video_facebook_feltoltes';

export const migrations = [
  {
    up: migration_20261128_140607_initial.up,
    down: migration_20261128_140607_initial.down,
    name: '20261128_140607_initial',
  },
  {
    up: migration_20261130_180823_consent_and_import.up,
    down: migration_20261130_180823_consent_and_import.down,
    name: '20261130_180823_consent_and_import',
  },
  {
    up: migration_20261130_182136_quote_video_stats_blocks.up,
    down: migration_20261130_182136_quote_video_stats_blocks.down,
    name: '20261130_182136_quote_video_stats_blocks',
  },
  {
    up: migration_20261206_093128_donation_block.up,
    down: migration_20261206_093128_donation_block.down,
    name: '20261206_093128_donation_block',
  },
  {
    up: migration_20261206_094908_donation_banki_adatok.up,
    down: migration_20261206_094908_donation_banki_adatok.down,
    name: '20261206_094908_donation_banki_adatok',
  },
  {
    up: migration_20261218_131628_video_facebook_feltoltes.up,
    down: migration_20261218_131628_video_facebook_feltoltes.down,
    name: '20261218_131628_video_facebook_feltoltes'
  },
];
