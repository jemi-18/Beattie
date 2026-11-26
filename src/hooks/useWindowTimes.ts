import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { getWindowTimes } from '@/storage/windows';
import { currentWindowTimes, type WindowTimes } from '@/utils/windowTimes';

// The signed-in person's eating-window times, refreshed whenever the screen comes into view.
export function useWindowTimes(): [WindowTimes, (t: WindowTimes) => void] {
  const [times, setTimes] = useState<WindowTimes>(() => currentWindowTimes());
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getWindowTimes().then((t) => active && setTimes(t));
      return () => {
        active = false;
      };
    }, [])
  );
  return [times, setTimes];
}
