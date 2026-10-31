import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Platform, StatusBar as RNStatusBar, StyleSheet, Text, View } from 'react-native';
import BottomTabBar, { TabKey } from './src/components/BottomTabBar';
import ResourcesScreen from './src/screens/ResourcesScreen';
import { colors } from './src/theme/colors';

function Placeholder({ title }: { title: string }) {
  return (
    <View style={styles.placeholder}>
      <Text style={styles.placeholderText}>{title} coming soon</Text>
    </View>
  );
}

export default function App() {
  const [tab, setTab] = useState<TabKey>('help');

  return (
    <View style={styles.container}>
      <View style={styles.body}>
        {tab === 'help' && <ResourcesScreen onBack={() => setTab('home')} />}
        {tab === 'home' && <Placeholder title="Home" />}
        {tab === 'chat' && <Placeholder title="Chat" />}
        {tab === 'diary' && <Placeholder title="Diary" />}
      </View>
      <BottomTabBar active={tab} onTabPress={setTab} />
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === 'ios' ? 54 : RNStatusBar.currentHeight ?? 24,
  },
  body: {
    flex: 1,
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 16,
    color: colors.textMuted,
  },
});