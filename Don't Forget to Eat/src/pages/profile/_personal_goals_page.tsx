import React from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getPersonalData, getGoalsData } from '../../helpers/data_manager/data_manager';
import { View, Text, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../constants/CSS/theme_context';
import {saveGoalsData } from '../../helpers/data_manager/data_manager';
import { useGoalsData, usePersonalData, useProgressData } from '../../helpers/data_manager/use_user_data';
import type { PersonalData } from '../../constants/data_struct/data_interface';
import type { GoalsData } from '../../constants/data_struct/data_interface';
import { GoalNumberField, MealTimeField } from '../../helpers/ui/display/goals_ui';
import { estimateDailyCalories, defaultWaterTargetMl } from '../../helpers/services/calorie_goals';
import { NavCardDisplay } from '../../helpers/ui/display/card_display';
import { useNavigation } from '@react-navigation/native';
import type { DrawerParamList } from '../../constants/data_struct/data_interface';
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import AppButton from '../../helpers/ui/display/app_button';


export function PersonalGoalsPage() {
  const { appStyles, typography, gradients, colors, spacing, radii } = useTheme();
  const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>();
  const { data: goals, setData: setGoals, loading } = useGoalsData();
  const { data: personal, setData: setPersonal } = usePersonalData();

  useFocusEffect(
    React.useCallback(() => {
      let mounted = true;
      (async () => {
        try {
          const latestPersonal = await getPersonalData();
          if (mounted && latestPersonal) setPersonal(latestPersonal);
          const latestGoals = await getGoalsData();
          if (mounted && latestGoals) setGoals(latestGoals);
        } catch (e) {
          console.error('refresh on focus failed', e);
        }
      })();
      return () => { mounted = false; };
    }, [setPersonal, setGoals])
  );


  if (loading) {
    return (
      <SafeAreaView style={[appStyles.screenContainer, { justifyContent: 'center', alignItems: 'center' }]}>        
        <ActivityIndicator size="large" color={colors.mainContent} />
        <Text style={{ marginTop: spacing.md, color: colors.mainContent }}>Loading goals...</Text>
      </SafeAreaView>
    );
  }
  
  
  const DEFAULT_MORNING = '08:00';
  const DEFAULT_NOON = '12:00';
  const DEFAULT_EVENING = '18:00';
  const working: GoalsData = goals ?? { goal_target: 0, goal_meal_time_morning: DEFAULT_MORNING, goal_meal_time_noon: DEFAULT_NOON, goal_meal_time_evening: DEFAULT_EVENING, water_target_ml: 2000 };

  return (
    <SafeAreaView style={appStyles.screenContainer}>
      <NavCardDisplay title=" ← Profile" onPress={() => navigation.navigate('Profile')} />
      <ScrollView style={appStyles.scrollView}>
        <View style={appStyles.contentOuter}>
          <LinearGradient colors={gradients.content as [string, string]} style={appStyles.gradientPanel}>
            <View style={appStyles.panelInner}>
              <Text style={typography.pageTitle}>Personal Goals</Text>
              <View style={[appStyles.section]}>
                <Text style={typography.sectionTitle}>Targets</Text>
                <GoalNumberField
                  label="Daily Target (calories)"
                  value={working.goal_target}
                  onSave={async (v: number) => {
                    const updated = { ...working, goal_target: v };
                    setGoals(updated);
                    try { await saveGoalsData(updated); } catch (e) { console.error('Failed saving goals', e); Alert.alert('Error', 'Failed to save goals'); }
                  }}
                />
                <GoalNumberField
                  label="Daily Water (ml)"
                  value={working.water_target_ml || 0}
                  onSave={async (v: number) => {
                    const updated = { ...working, water_target_ml: v };
                    setGoals(updated);
                    try { await saveGoalsData(updated); } catch (e) { console.error('Failed saving goals', e); Alert.alert('Error', 'Failed to save goals'); }
                  }}
                />
                {personal && (
                    <AppButton title="Suggest" onPress ={ async () => {
                      const suggestedCal = estimateDailyCalories(personal as PersonalData);
                      const suggestedWater = defaultWaterTargetMl(personal as PersonalData);
                      const updated: GoalsData = { ...working, goal_target: suggestedCal, water_target_ml: suggestedWater };
                      setGoals(updated);
                      try { await saveGoalsData(updated); } catch (e) { console.error('Failed saving goals', e); Alert.alert('Error', 'Failed to save goals'); }
                    }} />
                )}
              </View>
              <View style={[appStyles.section]}>
                <Text style={typography.sectionTitle}>Meal Times</Text>
                <MealTimeField
                  label="Morning Meal"
                  value={working.goal_meal_time_morning || DEFAULT_MORNING}
                  onSave={async (v: string) => {
                    const updated = { ...working, goal_meal_time_morning: v || DEFAULT_MORNING };
                    setGoals(updated);
                    try { await saveGoalsData(updated); } catch (e) { console.error('Failed saving goals', e); Alert.alert('Error', 'Failed to save goals'); }
                  }}
                />
                <MealTimeField
                  label="Noon Meal"
                  value={working.goal_meal_time_noon || DEFAULT_NOON}
                  onSave={async (v: string) => {
                    const updated = { ...working, goal_meal_time_noon: v || DEFAULT_NOON };
                    setGoals(updated);
                    try { await saveGoalsData(updated); } catch (e) { console.error('Failed saving goals', e); Alert.alert('Error', 'Failed to save goals'); }
                  }}
                />
                <MealTimeField
                  label="Evening Meal"
                  value={working.goal_meal_time_evening || DEFAULT_EVENING}
                  onSave={async (v: string) => {
                    const updated = { ...working, goal_meal_time_evening: v || DEFAULT_EVENING };
                    setGoals(updated);
                    try { await saveGoalsData(updated); } catch (e) { console.error('Failed saving goals', e); Alert.alert('Error', 'Failed to save goals'); }
                  }}
                />
              </View>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

