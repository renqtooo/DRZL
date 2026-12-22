import { useCallback, useEffect, useRef, useState } from 'react';
import { deviceStore } from './device';
import { emptyJournal, parseJournal, type Journal } from './model';

const storageKey = 'drzl.journal.v1';

export async function readStoredJournal() {
  return (await deviceStore.getItem(storageKey)) ?? deviceStore.getItem('vesti.journal.v1');
}

export function useJournal() {
  const [journal, setJournal] = useState(emptyJournal);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const current = useRef(emptyJournal);
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;
    readStoredJournal().then(raw => {
      if (!active) return;
      current.current = raw ? parseJournal(JSON.parse(raw)) : emptyJournal;
      setJournal(current.current);
      setReady(true);
    }).catch(() => { if (active) setStorageError(true); });
    return () => { active = false; };
  }, []);

  const edit = useCallback((fn: (value: Journal) => Journal) => {
    if (!ready) return;
    const updated = fn(current.current);
    current.current = updated;
    setJournal(updated);
    queue.current = queue.current.then(() => deviceStore.setItem(storageKey, JSON.stringify(updated)))
      .then(() => setStorageError(false), () => setStorageError(true));
  }, [ready]);

  return { journal, ready, edit, storageError };
}
