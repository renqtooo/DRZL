import { useEffect, useState } from 'react';
import { isRunningInExpoGo } from 'expo';
import { AppState, Platform } from 'react-native';

const repository = 'renqtooo/drzl';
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
  const github = 'https://github.com/';
  const assetPath = `/releases/download/v${version}/${filename}`;
  const apkUrl = asset.browser_download_url;
  if (!apkUrl.startsWith(github) || !apkUrl.endsWith(assetPath)) return undefined;
  // GitHub returns the repository's display casing in browser_download_url.
  if (apkUrl.slice(github.length, -assetPath.length).toLowerCase() !== repository.toLowerCase()) return undefined;
  return { version, apkUrl };
}

export function useReleaseUpdate() {
  const [available, setAvailable] = useState<ReleaseUpdate>();
  const [promptedVersion, setPromptedVersion] = useState<string>();

  useEffect(() => {
    if (Platform.OS !== 'android' || isRunningInExpoGo()) return;
    let pending: AbortController | undefined;
    const check = async () => {
      pending?.abort();
      const request = new AbortController();
      pending = request;
      const timeout = setTimeout(() => request.abort(), 8000);
      try {
        const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`, {
          headers: { Accept: 'application/vnd.github+json', 'Cache-Control': 'no-cache' },
          signal: request.signal,
        });
        if (!response.ok) return;
        const candidate = validRelease(await response.json());
        if (!request.signal.aborted) setAvailable(candidate);
      } catch { /* Retry on the next foreground transition. */ }
      finally {
        clearTimeout(timeout);
        if (pending === request) pending = undefined;
      }
    };
    let previousState = AppState.currentState ?? 'active';
    if (previousState !== 'background' && previousState !== 'inactive') void check();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active' && previousState !== 'active') void check();
      previousState = state;
    });
    return () => {
      subscription.remove();
      pending?.abort();
    };
  }, []);

  function markPrompted() {
    setPromptedVersion(available?.version);
  }

  const offer = available !== undefined && available.version !== promptedVersion;
  return { available, offer, markPrompted };
}
