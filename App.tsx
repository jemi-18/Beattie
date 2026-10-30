import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { MainTab } from './src/components/BottomTabs';
import AppScreen, { type AppRoute } from './src/screens/AppScreen';
import HomeScreen from './src/screens/HomeScreen';
import { listEntries } from './src/storage/db';
import type { Entry } from './src/storage/types';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('Home');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(true);
  const [entriesError, setEntriesError] = useState<string | null>(null);

  const refreshEntries = useCallback(async () => {
    setLoadingEntries(true);
    setEntriesError(null);
    try {
      setEntries(await listEntries());
    } catch (error) {
      setEntriesError(
        error instanceof Error ? error.message : 'Unable to load your entries.'
      );
    } finally {
      setLoadingEntries(false);
    }
  }, []);

  useEffect(() => {
    void refreshEntries();
  }, [refreshEntries]);

  const selectTab = (tab: MainTab) => setRoute(tab);
  const lastEntry = entries.find((entry) => {
    const now = new Date();
    const occurredAt = new Date(entry.occurredAt);
    return (
      entry.type === 'meal' &&
      occurredAt.getFullYear() === now.getFullYear() &&
      occurredAt.getMonth() === now.getMonth() &&
      occurredAt.getDate() === now.getDate()
    );
  });

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1 }}>
        <StatusBar style="dark" />
        {route === 'Home' ? (
          <HomeScreen
            lastEntry={
              lastEntry
                ? {
                    time: new Date(lastEntry.occurredAt).toLocaleTimeString([], {
                      hour: 'numeric',
                      minute: '2-digit',
                    }),
                    label: lastEntry.emotions.join(', ') || 'Entry saved',
                  }
                : null
            }
            entriesError={entriesError}
            selectedTab="Home"
            onNavigate={setRoute}
            onSelectTab={selectTab}
          />
        ) : (
          <AppScreen
            key={route}
            route={route}
            entries={entries}
            loadingEntries={loadingEntries}
            entriesError={entriesError}
            onBack={() => setRoute('Home')}
            onNavigate={setRoute}
            onSelectTab={selectTab}
            onEntriesChanged={refreshEntries}
          />
        )}
      </View>
    </SafeAreaProvider>
  );
}
