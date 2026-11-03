import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Alert, Platform, StatusBar as RNStatusBar, StyleSheet, Text, View } from 'react-native';
import BottomTabBar, { TabKey } from './src/components/BottomTabBar';
import { KNOWLEDGE_PAGES } from './src/content/knowledge';
import { TREATMENT_PAGES } from './src/content/treatment';
import KnowledgeDetailScreen from './src/screens/KnowledgeDetailScreen';
import KnowledgeScreen from './src/screens/KnowledgeScreen';
import ResourcesScreen from './src/screens/ResourcesScreen';
import SupportScreen from './src/screens/SupportScreen';
import TreatmentScreen from './src/screens/TreatmentScreen';
import { colors } from './src/theme/colors';

// Which page is showing inside the Help tab.
type HelpScreen = 'resources' | 'knowledge' | 'treatment' | 'support' | 'detail';
// Which list a detail page was opened from, so Back returns there.
type ListScreen = 'knowledge' | 'treatment';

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
  const [detailKey, setDetailKey] = useState<string | null>(null);
  const [detailFrom, setDetailFrom] = useState<ListScreen>('knowledge');

  // Switching tabs always brings the Help tab back to the Resources page.
  const handleTabPress = (next: TabKey) => {
    setHelpScreen('resources');
    setDetailKey(null);
    setTab(next);
  };

  const handleCategoryPress = (key: string) => {
    if (key === 'knowledge') {
      setHelpScreen('knowledge');
    } else if (key === 'treatment') {
      setHelpScreen('treatment');
    } else if (key === 'support') {
      setHelpScreen('support');
    }
  };

  const openDetail = (from: ListScreen, key: string) => {
    if (KNOWLEDGE_PAGES[key] || TREATMENT_PAGES[key]) {
      setDetailKey(key);
      setDetailFrom(from);
      setHelpScreen('detail');
    } else {
      Alert.alert('Coming soon', 'This page isn’t ready yet.');
    }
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
          <KnowledgeScreen
            onBack={() => setHelpScreen('resources')}
            onItemPress={(key) => openDetail('knowledge', key)}
          />
        )}
        {tab === 'help' && helpScreen === 'treatment' && (
          <TreatmentScreen
            onBack={() => setHelpScreen('resources')}
            onItemPress={(key) => openDetail('treatment', key)}
          />
        )}
        {tab === 'help' && helpScreen === 'support' && (
          <SupportScreen onBack={() => setHelpScreen('resources')} />
        )}
        {tab === 'help' && helpScreen === 'detail' && detailKey && (
          <KnowledgeDetailScreen
            pageKey={detailKey}
            onBack={() => setHelpScreen(detailFrom)}
          />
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