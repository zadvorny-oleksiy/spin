import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { DEFAULTS, parseSettings, type Settings } from './settings';

const STORAGE_KEY = 'spin.settings';

/**
 * The last record and the volume, remembered between launches. A
 * demo passes `fixed` settings: it starts from them and saves
 * nothing, so every take begins the same way. `ready` turns true once
 * the stored ones are read.
 */
export function useSettings(fixed?: Settings) {
  const [settings, setSettings] = useState<Settings>(fixed ?? DEFAULTS);
  const [ready, setReady] = useState(!!fixed);
  const remember = !fixed;

  useEffect(() => {
    if (!remember) return;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((json) => setSettings(parseSettings(json)))
      .finally(() => setReady(true));
  }, [remember]);

  const change = (patch: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch };
      if (remember) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  return { settings, ready, change };
}
