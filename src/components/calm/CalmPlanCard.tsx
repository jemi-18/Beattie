import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { getCalmPlan } from '@/storage/calmPlan';

// Shows "My calm plan" during the urge timer, or a nudge to make one.
export function CalmPlanCard() {
  const router = useRouter();
  const [plan, setPlan] = useState<string[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getCalmPlan().then((p) => active && setPlan(p));
      return () => {
        active = false;
      };
    }, [])
  );

  if (plan === null) return null;

  if (!plan.length) {
    return (
      <Pressable onPress={() => router.push('/calm-plan')} accessibilityRole="button" style={styles.empty} hitSlop={6}>
        <Ionicons name="list-outline" size={16} color={colors.green} />
        <Text style={styles.emptyText}>Make your calm plan for next time</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.card} accessible accessibilityLabel={`Your calm plan: ${plan.join(', ')}`}>
      <View style={styles.top}>
        <Text style={styles.title}>Your calm plan</Text>
        <Pressable onPress={() => router.push('/calm-plan')} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.edit}>Edit</Text>
        </Pressable>
      </View>
      {plan.map((item, i) => (
        <View key={`${i}-${item}`} style={styles.row}>
          <Text style={styles.number}>{i + 1}</Text>
          <Text style={styles.item}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.greenTint, borderRadius: 18, padding: 14, gap: 8, alignSelf: 'stretch' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: colors.greenDark },
  edit: { fontSize: 13, fontWeight: '600', color: colors.green, textDecorationLine: 'underline' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  number: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.surface,
    color: colors.greenDark,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 22,
    overflow: 'hidden',
  },
  item: { flex: 1, fontSize: 15, lineHeight: 22, color: colors.greenDark },
  empty: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center' },
  emptyText: { fontSize: 14, fontWeight: '600', color: colors.green, textDecorationLine: 'underline' },
});
