import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Platform, StatusBar as RNStatusBar, StyleSheet, Text, View } from 'react-native';
import BottomTabBar, { TabKey } from './src/components/BottomTabBar';
import KnowledgeScreen from './src/screens/KnowledgeScreen';
import ResourcesScreen from './src/screens/ResourcesScreen';
import { colors } from './src/theme/colors';

// Which page is showing inside the Help tab.
type HelpScreen = 'resources' | 'knowledge';

function Placeholder({ title }: { title: string }) {
  return (
    <View style={styles.placeholder}>
      <Text style={styles.placeholderText}>{title} coming soon</Text>
    </View>
  );
}

export default function App() {
  const [tab, setTab] = useState<TabKey>('help');
  const [helpScreen, setHelpScreen] = useState<HelpScreen>('resources');

  // Switching tabs always brings the Help tab back to the Resources page.
  const handleTabPress = (next: TabKey) => {
    setHelpScreen('resources');
    setTab(next);
  };

  const handleCategoryPress = (key: string) => {
    if (key === 'knowledge') {
      setHelpScreen('knowledge');
    }
    // 'treatment' and 'support' pages come later.
  };

  return (
    <View style={styles.container}>
      <View style={styles.body}>
        {tab === 'help' && helpScreen === 'resources' && (
          <ResourcesScreen
            onBack={() => handleTabPress('home')}
            onCategoryPress={handleCategoryPress}
          />
        )}
        {tab === 'help' && helpScreen === 'knowledge' && (
          <KnowledgeScreen onBack={() => setHelpScreen('resources')} />
        )}
        {tab === 'home' && <Placeholder title="Home" />}
        {tab === 'chat' && <Placeholder title="Chat" />}
        {tab === 'diary' && <Placeholder title="Diary" />}
      </View>
      <BottomTabBar active={tab} onTabPress={handleTabPress} />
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