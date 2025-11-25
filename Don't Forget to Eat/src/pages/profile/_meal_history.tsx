import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../constants/CSS/theme_context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { DrawerParamList } from '../../constants/data_struct/data_interface';
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import { getUserData } from '../../helpers/data_manager/data_manager';
import type { UserData} from '../../constants/data_struct/data_interface';
import { NavCardDisplay } from '../../helpers/ui/display/card_display';

interface DaySummary {
  date: string;
  morning?: { time?: string; calories: number };
  noon?: { time?: string; calories: number };
  evening?: { time?: string; calories: number };
  snacksCalories: number;
  total: number;
  snackCount: number;
}

export function MealHistoryPage() {
  const { appStyles, typography, gradients, colors, spacing } = useTheme();
  const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>();
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<DaySummary[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const full: UserData = await getUserData();
      const progressArr = Array.isArray(full.user_progress_data) ? full.user_progress_data : [];
      const summaries: DaySummary[] = progressArr
        .filter(p => !!p.date)
        .map(p => {
          const snacks = (p.achieved_snacks ?? []) as { time: string; calories: number }[];
          const snacksCalories = snacks.reduce((sum: number, s: { time?: string; calories?: number }) => sum + (s.calories || 0), 0);
          const m1 = p.achieved_meal_calories_morning || 0;
            const m2 = p.achieved_meal_calories_noon || 0;
            const m3 = p.achieved_meal_calories_evening || 0;
          const total = m1 + m2 + m3 + snacksCalories;
          return {
            date: p.date!,
            morning: m1 > 0 || p.achieved_meal_time_morning ? { time: p.achieved_meal_time_morning, calories: m1 } : undefined,
            noon: m2 > 0 || p.achieved_meal_time_noon ? { time: p.achieved_meal_time_noon, calories: m2 } : undefined,
            evening: m3 > 0 || p.achieved_meal_time_evening ? { time: p.achieved_meal_time_evening, calories: m3 } : undefined,
            snacksCalories,
            snackCount: snacks.length,
            total,
          } as DaySummary;
        })
        .sort((a, b) => (a.date < b.date ? 1 : -1));
      setHistory(summaries);
    } catch (e) {
      console.error('Failed loading meal history', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (loading) {
    return (
      <SafeAreaView style={[appStyles.screenContainer, { justifyContent: 'center', alignItems: 'center' }]}>       
        <ActivityIndicator size="large" color={colors.mainContent} />
        <Text style={{ marginTop: spacing.md, color: colors.mainContent }}>Loading meal history...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={appStyles.screenContainer}>
      <NavCardDisplay title=" ← Profile" onPress={() => navigation.navigate('Profile')} />
      <ScrollView style={appStyles.scrollView}>
        <View style={appStyles.contentOuter}>
          <LinearGradient colors={gradients.content as [string,string]} style={appStyles.gradientPanel}>
            <View style={appStyles.panelInner}>
              <Text style={typography.pageTitle}>Meal History</Text>
              {history.length === 0 && (
                <Text style={[typography.sectionDescription, { marginTop: spacing.lg }]}>No historical meal data yet.</Text>
              )}
              <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
                {history.map(day => (
                  <View key={day.date} style={{ borderWidth:1, borderColor: colors.borderLight, borderRadius: 16, padding: spacing.lg, backgroundColor: 'transparent', gap: spacing.xs }}>
                    <Text style={[typography.cardTitle, { marginBottom: spacing.xs }]}>{day.date}</Text>
                    {day.morning && (
                      <Text style={typography.cardDescription}>Morning: {day.morning.time || '—'} • {day.morning.calories} cal</Text>
                    )}
                    {day.noon && (
                      <Text style={typography.cardDescription}>Noon: {day.noon.time || '—'} • {day.noon.calories} cal</Text>
                    )}
                    {day.evening && (
                      <Text style={typography.cardDescription}>Evening: {day.evening.time || '—'} • {day.evening.calories} cal</Text>
                    )}
                    <Text style={typography.cardDescription}>Snacks: {day.snackCount} • {day.snacksCalories} cal</Text>
                    <Text style={[typography.cardDescription, { fontWeight: '600', marginTop: spacing.xs }]}>Total: {day.total} cal</Text>
                  </View>
                ))}
              </View>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default MealHistoryPage;
