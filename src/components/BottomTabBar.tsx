import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export type TabKey = 'home' | 'chat' | 'diary' | 'help';

type Tab = {
  key: TabKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const LEFT_TABS: Tab[] = [
  { key: 'home', label: 'Home', icon: 'home-outline' },
  { key: 'chat', label: 'Chat', icon: 'chatbox-outline' },
];

const RIGHT_TABS: Tab[] = [
  { key: 'diary', label: 'Diary', icon: 'list-outline' },
  { key: 'help', label: 'Help', icon: 'gift-outline' },
];

type Props = {
  active: TabKey;
  onTabPress?: (tab: TabKey) => void;
  onAddPress?: () => void;
};

export default function BottomTabBar({ active, onTabPress, onAddPress }: Props) {
  const renderTab = (tab: Tab) => {
    const isActive = tab.key === active;
    const tint = isActive ? colors.green : colors.textMuted;
    return (
      <Pressable
        key={tab.key}
        style={styles.tab}
        onPress={() => onTabPress?.(tab.key)}
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive }}
        accessibilityLabel={tab.label}
      >
        <View style={[styles.iconPill, isActive && styles.iconPillActive]}>
          <Ionicons name={tab.icon} size={22} color={tint} />
        </View>
        <Text style={[styles.label, { color: tint }, isActive && styles.labelActive]}>
          {tab.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.bar}>
      {LEFT_TABS.map(renderTab)}
      <View style={styles.tab}>
        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
          onPress={onAddPress}
          accessibilityRole="button"
          accessibilityLabel="Add"
        >
          <Ionicons name="add" size={30} color={colors.textPrimary} />
        </Pressable>
      </View>
      {RIGHT_TABS.map(renderTab)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    paddingBottom: 28,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
  },
  iconPill: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 16,
  },
  iconPillActive: {
    backgroundColor: colors.greenTint,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  labelActive: {
    fontWeight: '700',
  },
  addButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginTop: -28,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderControl,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  addButtonPressed: {
    backgroundColor: colors.segmentBg,
  },
});
