import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { CALM_SOUNDS, type CalmSound } from '@/data/sounds';

type IconName = ComponentProps<typeof Ionicons>['name'];

// Large tiles (Calm sounds screen) or a compact row of chips (inside the urge timer).
export function CalmSoundTiles({
  currentId,
  onToggle,
  compact = false,
}: {
  currentId: string | null;
  onToggle: (sound: CalmSound) => void;
  compact?: boolean;
}) {
  return (
    <View style={compact ? styles.chipRow : styles.grid}>
      {CALM_SOUNDS.map((s) => {
        const playing = currentId === s.id;
        const label = playing ? `Pause ${s.title}` : `Play ${s.title}`;
        if (compact) {
          return (
            <Pressable
              key={s.id}
              onPress={() => onToggle(s)}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: playing }}
              style={[styles.chip, { backgroundColor: playing ? s.text : s.tint }]}
            >
              <Ionicons name={playing ? 'pause' : 'play'} size={14} color={playing ? colors.surface : s.text} />
              <Text style={[styles.chipText, { color: playing ? colors.surface : s.text }]}>{s.title}</Text>
            </Pressable>
          );
        }
        return (
          <Pressable
            key={s.id}
            onPress={() => onToggle(s)}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected: playing }}
            style={[styles.tile, { backgroundColor: s.tint }, playing && { borderColor: s.text }]}
          >
            <View style={styles.tileTop}>
              <Ionicons name={s.icon as IconName} size={26} color={s.text} />
              <View style={[styles.playButton, { backgroundColor: s.text }]}>
                <Ionicons name={playing ? 'pause' : 'play'} size={16} color={colors.surface} />
              </View>
            </View>
            <Text style={[styles.tileTitle, { color: s.text }]}>{s.title}</Text>
            <Text style={[styles.tileSubtitle, { color: s.text }]}>{playing ? 'Playing…' : s.subtitle}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  tile: {
    width: '48.5%',
    minHeight: 130,
    borderRadius: 20,
    padding: 16,
    gap: 4,
    borderWidth: 2,
    borderColor: 'transparent',
    justifyContent: 'flex-end',
  },
  tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'auto' },
  playButton: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  tileTitle: { fontSize: 16, fontWeight: '700', marginTop: 16 },
  tileSubtitle: { fontSize: 12, opacity: 0.85 },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
});
