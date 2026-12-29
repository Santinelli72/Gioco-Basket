/**
 * Gift personalization module (URL params + storage persistence).
 * Pure module — zero DOM dependencies.
 */

import { createBrowserStorage } from './storage.js';

export const GIFT_STORAGE_KEY = 'lavagnetta_coach_gift_v1';

export const DEFAULT_GIFT_CONFIG = {
  coachName: 'Coach Marco',
  teamName: 'Virtus Spogliatoio',
  primaryColor: '#F97316',
  secondaryColor: '#F59E0B',
  dedica:
    "Buon compleanno Coach! Ecco la tua lavagnetta ufficiale per vincere ogni partita all'ultimo secondo (e trovare finalmente una scusa credibile per lamentarsi degli arbitri).",
};

function isValidHexColor(value) {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

function sanitizeConfig(raw) {
  const merged = {
    coachName:
      typeof raw?.coachName === 'string' && raw.coachName.trim()
        ? raw.coachName.trim()
        : DEFAULT_GIFT_CONFIG.coachName,
    teamName:
      typeof raw?.teamName === 'string' && raw.teamName.trim()
        ? raw.teamName.trim()
        : DEFAULT_GIFT_CONFIG.teamName,
    primaryColor: isValidHexColor(raw?.primaryColor)
      ? raw.primaryColor.trim()
      : DEFAULT_GIFT_CONFIG.primaryColor,
    secondaryColor: isValidHexColor(raw?.secondaryColor)
      ? raw.secondaryColor.trim()
      : DEFAULT_GIFT_CONFIG.secondaryColor,
    dedica:
      typeof raw?.dedica === 'string' && raw.dedica.trim()
        ? raw.dedica.trim()
        : DEFAULT_GIFT_CONFIG.dedica,
  };
  return merged;
}

export function loadGiftConfig(searchString = '', storage = createBrowserStorage()) {
  let saved = {};
  try {
    const raw = storage.getItem(GIFT_STORAGE_KEY);
    if (raw) saved = JSON.parse(raw) || {};
  } catch {
    saved = {};
  }

  const params = new URLSearchParams(searchString);
  const fromUrl = {};

  if (params.get('coach')) fromUrl.coachName = params.get('coach');
  if (params.get('team')) fromUrl.teamName = params.get('team');
  if (params.get('primary')) fromUrl.primaryColor = params.get('primary');
  if (params.get('secondary')) fromUrl.secondaryColor = params.get('secondary');
  if (params.get('dedica')) fromUrl.dedica = params.get('dedica');

  return sanitizeConfig({
    ...DEFAULT_GIFT_CONFIG,
    ...saved,
    ...fromUrl,
  });
}

export function saveGiftConfig(config, storage = createBrowserStorage()) {
  const clean = sanitizeConfig(config);
  storage.setItem(GIFT_STORAGE_KEY, JSON.stringify(clean));
  return clean;
}

export function buildGiftShareUrl(baseUrl, config) {
  const clean = sanitizeConfig(config);
  const params = new URLSearchParams();
  params.set('coach', clean.coachName);
  params.set('team', clean.teamName);
  params.set('primary', clean.primaryColor);
  params.set('secondary', clean.secondaryColor);
  params.set('dedica', clean.dedica);
  return `${baseUrl}?${params.toString()}`;
}
