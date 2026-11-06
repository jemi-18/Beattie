import Ionicons from '@expo/vector-icons/Ionicons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';

type IconName = ComponentProps<typeof Ionicons>['name'];

// Tab order and look from the mockup: Today, Log, Urge, Rhythm.
const TABS: Record<string, { label: string; icon: IconName; activeIcon: IconName }> = {
  today: { label: 'Today', icon: 'home-outline', activeIcon: 'home' },
  log: { label: 'Log', icon: 'add-circle-outline', activeIcon: 'add-circle' },
  urge: { label: 'Urge', icon: 'heart-outline', activeIcon: 'heart' },
  rhythm: { label: 'Rhythm', icon: 'time-outline', activeIcon: 'time' },
};

export function BeattieTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const focused = state.index === index;

        function onPress() {
          if (!focused) navigateToTab(route.key);
        }

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            style={[styles.tab, focused && styles.tabActive]}
          >
            <Ionicons
              name={focused ? tab.activeIcon : tab.icon}
              size={22}
              color={focused ? colors.green : colors.textMuted}
            />
            <Text style={[styles.label, focused && styles.labelActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 8,
    borderRadius: 16,
  },
  tabActive: {
    backgroundColor: colors.greenTint,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  labelActive: {
    color: colors.green,
  },
});
