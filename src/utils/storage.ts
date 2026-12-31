import {getLevelFromXp} from '../data/progression';
import {
  RADIO_PRICE,
  RECORD_PLAYER_PRICE,
  VINYL_PACK_PRICE,
  VINYL_PACK_TRACK_IDS,
  VINYL_SINGLE_PRICE,
} from '../data/teas';
import {
  EquipmentId,
  GameSettings,
  JournalRecord,
  MusicTrackId,
  TeaHouseSaveData,
} from '../types/tea';
import {
  CURRENT_DATA_SCHEMA_VERSION,
  DEFAULT_SAVE,
  DEFAULT_SETTINGS,
  migrateSaveDataPayload,
  migrateSettingsPayload,
} from './versionMigration';

const STORAGE_KEY = 'baan_cha_save_v2';
const LEGACY_KEY = 'baan_cha_save_v1';
const SETTINGS_KEY = 'baan_cha_settings_v1';
const SCHEMA_VERSION_KEY = 'baan_cha_schema_version_v1';
const LAST_VERSION_KEY = 'baan_cha_last_version_v1';

export {DEFAULT_SETTINGS};

export function loadSaveData(): TeaHouseSaveData {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as unknown;
    const migrated = migrateSaveDataPayload(parsed);

    // Upgrade legacy v1 saves seamlessly to v2 storage key
    if (!localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    }
    localStorage.setItem(SCHEMA_VERSION_KEY, String(CURRENT_DATA_SCHEMA_VERSION));
    return migrated;
  } catch {
    return DEFAULT_SAVE;
  }
}

export function saveBrewRecord(
  current: TeaHouseSaveData,
  record: JournalRecord,
  warmthEarned: number,
  xpEarned: number,
  guestId?: string,
): TeaHouseSaveData {
  const nextXp = current.xp + xpEarned;
  const nextLevel = getLevelFromXp(nextXp);
  const visitedGuestIds =
    guestId && !current.visitedGuestIds.includes(guestId)
      ? [...current.visitedGuestIds, guestId]
      : current.visitedGuestIds;

  const next: TeaHouseSaveData = {
    xp: nextXp,
    level: nextLevel,
    warmthPoints: current.warmthPoints + warmthEarned,
    coins: current.coins + warmthEarned,
    ownedEquipmentIds: current.ownedEquipmentIds,
    hasRadio: current.hasRadio,
    hasRecordPlayer: current.hasRecordPlayer,
    hasVinylPack: current.hasVinylPack,
    ownedVinylTrackIds: current.ownedVinylTrackIds,
    totalCups: current.totalCups + 1,
    teaCounts: {
      ...current.teaCounts,
      [record.teaId]: (current.teaCounts[record.teaId] ?? 0) + 1,
    },
    visitedGuestIds,
    history: [record, ...current.history].slice(0, 30),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    localStorage.setItem(SCHEMA_VERSION_KEY, String(CURRENT_DATA_SCHEMA_VERSION));
  } catch {
    // Ignore storage errors cleanly
  }

  return next;
}

export function purchaseEquipment(
  current: TeaHouseSaveData,
  equipmentId: EquipmentId,
  price: number,
): TeaHouseSaveData {
  if (current.ownedEquipmentIds.includes(equipmentId) || current.coins < price) {
    return current;
  }
  const next: TeaHouseSaveData = {
    ...current,
    coins: Math.max(0, current.coins - price),
    ownedEquipmentIds: [...current.ownedEquipmentIds, equipmentId],
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    localStorage.setItem(SCHEMA_VERSION_KEY, String(CURRENT_DATA_SCHEMA_VERSION));
  } catch {
    // Ignore storage errors cleanly
  }
  return next;
}

function persistSaveData(next: TeaHouseSaveData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    localStorage.setItem(SCHEMA_VERSION_KEY, String(CURRENT_DATA_SCHEMA_VERSION));
  } catch {
    // Ignore storage errors cleanly
  }
}

export function purchaseRadio(current: TeaHouseSaveData): TeaHouseSaveData {
  if (current.hasRadio || current.coins < RADIO_PRICE) return current;
  const next: TeaHouseSaveData = {
    ...current,
    coins: Math.max(0, current.coins - RADIO_PRICE),
    hasRadio: true,
  };
  persistSaveData(next);
  return next;
}

export function purchaseRecordPlayer(
  current: TeaHouseSaveData,
): TeaHouseSaveData {
  if (current.hasRecordPlayer || current.coins < RECORD_PLAYER_PRICE) {
    return current;
  }
  const next: TeaHouseSaveData = {
    ...current,
    coins: Math.max(0, current.coins - RECORD_PLAYER_PRICE),
    hasRecordPlayer: true,
  };
  persistSaveData(next);
  return next;
}

export function purchaseVinylPack(current: TeaHouseSaveData): TeaHouseSaveData {
  if (current.hasVinylPack || current.coins < VINYL_PACK_PRICE) {
    return current;
  }
  const merged = new Set<MusicTrackId>([
    ...current.ownedVinylTrackIds,
    ...VINYL_PACK_TRACK_IDS,
  ]);
  const next: TeaHouseSaveData = {
    ...current,
    coins: Math.max(0, current.coins - VINYL_PACK_PRICE),
    hasVinylPack: true,
    ownedVinylTrackIds: Array.from(merged),
  };
  persistSaveData(next);
  return next;
}

export function purchaseVinylTrack(
  current: TeaHouseSaveData,
  trackId: MusicTrackId,
): TeaHouseSaveData {
  if (
    trackId === 'none' ||
    current.ownedVinylTrackIds.includes(trackId) ||
    current.coins < VINYL_SINGLE_PRICE
  ) {
    return current;
  }
  const next: TeaHouseSaveData = {
    ...current,
    coins: Math.max(0, current.coins - VINYL_SINGLE_PRICE),
    ownedVinylTrackIds: [...current.ownedVinylTrackIds, trackId],
  };
  persistSaveData(next);
  return next;
}

export function recordGuestVisit(
  current: TeaHouseSaveData,
  guestId: string,
): TeaHouseSaveData {
  if (!guestId || current.visitedGuestIds.includes(guestId)) {
    return current;
  }
  const next: TeaHouseSaveData = {
    ...current,
    visitedGuestIds: [...current.visitedGuestIds, guestId],
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    localStorage.setItem(SCHEMA_VERSION_KEY, String(CURRENT_DATA_SCHEMA_VERSION));
  } catch {
    // Ignore storage errors cleanly
  }

  return next;
}

export function clearSaveData(): TeaHouseSaveData {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_SAVE;
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      const memGb =
        typeof navigator !== 'undefined' &&
        'deviceMemory' in navigator &&
        typeof (navigator as Navigator & {deviceMemory?: number})
          .deviceMemory === 'number'
          ? (navigator as Navigator & {deviceMemory?: number}).deviceMemory ??
            null
          : null;
      if (memGb !== null && memGb <= 2) {
        return {
          ...DEFAULT_SETTINGS,
          graphicsQuality: 'low',
          resolutionScale: 'hd',
          shadowsEnabled: false,
          antialiasEnabled: false,
          particlesEnabled: false,
          optimizationProfile: 'auto',
        };
      }
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(raw) as unknown;
    const migrated = migrateSettingsPayload(parsed);
    localStorage.setItem(SCHEMA_VERSION_KEY, String(CURRENT_DATA_SCHEMA_VERSION));
    return migrated;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    localStorage.setItem(SCHEMA_VERSION_KEY, String(CURRENT_DATA_SCHEMA_VERSION));
  } catch {
    // Ignore storage errors
  }
}

export function loadLastSeenVersion(): string | null {
  try {
    return localStorage.getItem(LAST_VERSION_KEY);
  } catch {
    return null;
  }
}

export function saveLastSeenVersion(version: string): void {
  try {
    localStorage.setItem(LAST_VERSION_KEY, version);
  } catch {
    // Ignore storage errors
  }
}
