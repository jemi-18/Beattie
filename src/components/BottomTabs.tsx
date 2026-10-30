import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

export type MainTab = 'Home' | 'Diary' | 'Trends' | 'Profile';

const TABS: { id: MainTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'Home', label: 'Home', icon: 'home-outline' },
  { id: 'Diary', label: 'Diary', icon: 'book-outline' },
  { id: 'Trends', label: 'Trends', icon: 'stats-chart-outline' },
  { id: 'Profile', label: 'Profile', icon: 'person-outline' },
];

interface BottomTabsProps {
  selected: MainTab;
  onSelect: (tab: MainTab) => void;
}

export default function BottomTabs({ selected, onSelect }: BottomTabsProps) {
  return (
    <View style={styles.tabBar}>
      {TABS.map((tab) => {
        const isSelected = selected === tab.id;
        return (
          <Pressable
            key={tab.id}
            style={styles.tabButton}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(tab.id)}
          >
            <Ionicons
              name={tab.icon}
              size={24}
              color={isSelected ? colors.green : colors.textMuted}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    borderTopColor: colors.divider,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    paddingBottom: 4,
  },
  tabButton: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
