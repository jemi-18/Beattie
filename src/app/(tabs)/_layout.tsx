import { Tabs } from 'expo-router/js-tabs';

import { BeattieTabBar } from '@/components/navigation/BeattieTabBar';
import { colors } from '@/constants/colors';

// Main app: Today, Log, Urge, Rhythm (from the BEATTIE mockup).
export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <BeattieTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="today" />
      <Tabs.Screen name="log" />
      <Tabs.Screen name="urge" />
      <Tabs.Screen name="rhythm" />
    </Tabs>
  );
}
