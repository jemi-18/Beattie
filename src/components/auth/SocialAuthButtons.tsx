import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import {
  availableProviders,
  PROVIDER_LABELS,
  type SocialProvider,
} from '@/storage/socialAuth';

type IconName = ComponentProps<typeof Ionicons>['name'];

// Each provider's button follows its own sign-in colour guidance.
// Icons come from the Ionicons set that ships with Expo. When real sign-in is
// set up, swap in each company's official logo from its brand guidelines.
const PROVIDER_STYLE: Record<
  SocialProvider,
  { icon: IconName; background: string; text: string; border?: string }
> = {
  google: {
    icon: 'logo-google',
    background: colors.surface,
    text: colors.textPrimary,
    border: colors.borderControl,
  },
  facebook: { icon: 'logo-facebook', background: '#1877F2', text: '#FFFFFF' },
};

interface SocialAuthButtonsProps {
  onSelect: (provider: SocialProvider) => void;
  disabled?: boolean;
}

export function SocialAuthButtons({ onSelect, disabled = false }: SocialAuthButtonsProps) {
  return (
    <View style={styles.wrapper}>
      {availableProviders().map((provider) => {
        const look = PROVIDER_STYLE[provider];
        const label = `Continue with ${PROVIDER_LABELS[provider]}`;
        return (
          <Pressable
            key={provider}
            onPress={() => onSelect(provider)}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ disabled }}
            style={({ pressed }) => [
              styles.pill,
              {
                backgroundColor: look.background,
                borderColor: look.border ?? look.background,
              },
              pressed && !disabled && styles.pressed,
              disabled && styles.disabled,
            ]}
          >
            <Ionicons name={look.icon} size={20} color={look.text} />
            <Text style={[styles.label, { color: look.text }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 56,
    borderRadius: 999,
    borderWidth: 1.5,
    paddingHorizontal: 20,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.6,
  },
  label: {
    fontSize: 17,
    fontWeight: '700',
  },
});
