import { useEffect, useState } from 'react';
import { isRunningInExpoGo } from 'expo';
import { Platform } from 'react-native';
import { deviceStore } from './device';

const repository = 'renqtooo/drzl';
const checkKey = 'drzl.update.checkedDay';
const promptKey = 'drzl.update.promptedDay';
const releaseKey = 'drzl.update.available';
const installedVersion = (require('../app.json') as { expo: { version: string } }).expo.version;

export type ReleaseUpdate = { version: string; apkUrl: string };

function parts(version: string) {
  const match = /^(?:v)?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(version);
  return match?.slice(1).map(Number);
}

function newer(version: string) {
  const next = parts(version);
  const current = parts(installedVersion);
  if (!next || !current) return false;
  for (let i = 0; i < 3; i++) {
    if (next[i]! !== current[i]!) return next[i]! > current[i]!;
  }
  return false;
}

function validRelease(value: unknown): ReleaseUpdate | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const release = value as { tag_name?: unknown; assets?: unknown };
  if (typeof release.tag_name !== 'string' || !newer(release.tag_name) || !Array.isArray(release.assets)) return undefined;
  const version = release.tag_name.replace(/^v/, '');
  const filename = `DRZL-v${version}.apk`;
  const asset = release.assets.find(item => item && typeof item === 'object' && item.name === filename);
  if (!asset || typeof asset.browser_download_url !== 'string') return undefined;
  const url = new URL(asset.browser_download_url);
  if (url.protocol !== 'https:' || url.hostname !== 'github.com' ||
    url.pathname !== `/${repository}/releases/download/v${version}/${filename}`) return undefined;
  return { version, apkUrl: url.toString() };
}

function localDay() {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

export function useReleaseUpdate() {
  const [available, setAvailable] = useState<ReleaseUpdate>();
  const [offer, setOffer] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'android' || isRunningInExpoGo()) return;
    let active = true;
    const check = async () => {
      const day = localDay();
      let candidate: ReleaseUpdate | undefined;
      try {
        const cached = await deviceStore.getItem(releaseKey);
        if (cached) candidate = validRelease(JSON.parse(cached));
      } catch { /* A missing cache does not prevent the check. */ }
      try {
        if (await deviceStore.getItem(checkKey) !== day) {
          await deviceStore.setItem(checkKey, day);
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 8000);
          try {
            const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`, {
              headers: { Accept: 'application/vnd.github+json' }, signal: controller.signal,
            });
            if (response.ok) {
              candidate = validRelease(await response.json());
              if (candidate) await deviceStore.setItem(releaseKey, JSON.stringify({ tag_name: `v${candidate.version}`,
                assets: [{ name: `DRZL-v${candidate.version}.apk`, browser_download_url: candidate.apkUrl }] }));
              else await deviceStore.removeItem(releaseKey);
            }
          } finally { clearTimeout(timeout); }
        }
      } catch { /* Keep a previously discovered update when offline. */ }
      if (!active) return;
      setAvailable(candidate);
      if (candidate) {
        try { setOffer(await deviceStore.getItem(promptKey) !== day); }
        catch { setOffer(true); }
      }
    };
    void check();
    return () => { active = false; };
  }, []);

  function markPrompted() {
    setOffer(false);
    void deviceStore.setItem(promptKey, localDay()).catch(() => {});
  }

  return { available, offer, markPrompted };
}
