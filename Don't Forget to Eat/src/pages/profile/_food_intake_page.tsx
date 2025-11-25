import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, ActivityIndicator} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { recordMeal, clearMeal, addWaterIntake, accumulateMealCalories, loadAllUserData, updateSnack, newDailyProgress, } from '../../helpers/data_manager/data_manager';
import type { ProgressData } from '../../constants/data_struct/data_interface';
import { useProgressData, useGoalsData } from '../../helpers/data_manager/use_user_data';
import { useTheme } from '../../constants/CSS/theme_context';
import { ProgressBar, MealEntryField } from '../../helpers/ui/display/progress_and_meals';
import AppButton from '../../helpers/ui/display/app_button';
import FoodSearchModal from '../../helpers/ui/display/food_search_modal';
import { useNavigation } from '@react-navigation/native';
import { CardDisplay,NavCardDisplay } from '../../helpers/ui/display/card_display';
import type { DrawerParamList } from '../../constants/data_struct/data_interface';
import type { DrawerNavigationProp } from '@react-navigation/drawer';


export function FoodIntakePage() {
  const { appStyles, typography, gradients, colors, spacing, radii } = useTheme();
  const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>();
  const { data: progress, setData: setProgress, loading: loadingProgress } = useProgressData();
  const { data: goals, setData: setGoals, loading: loadingGoals } = useGoalsData();
  const loading = loadingProgress || loadingGoals;
  const goalTarget = goals?.goal_target ?? 0;
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  const [pendingFood, setPendingFood] = useState<{ description: string; calories: number } | null>(null);
  const [showTargetPicker, setShowTargetPicker] = useState(false);

  const refreshAll = useCallback(async () => {
    try {
      const all = await loadAllUserData();
      setProgress(all.progress);
      setGoals(all.goals);
    } catch {}
  }, [setProgress, setGoals]);

  useEffect(() => { refreshAll(); }, [refreshAll]);


  const recomputeAchieved = (p: any) => {
    const snackTotal = (p.achieved_snacks ?? []).reduce((a: number, b: { calories?: number }) => a + (b?.calories ?? 0), 0);
    const m1 = p.achieved_meal_calories_morning ?? 0;
    const m2 = p.achieved_meal_calories_noon ?? 0;
    const m3 = p.achieved_meal_calories_evening ?? 0;
    p.achieved_target = m1 + m2 + m3 + snackTotal;
    return p;
  };

  const recomputeAndSet = (p: ProgressData | null) => {
    const today = new Date().toISOString().slice(0,10);
    const updated = recomputeAchieved({ ...(p || newDailyProgress(today)) });
    setProgress(updated as ProgressData);
  };

  if (loading) {
    return (
      <SafeAreaView style={[appStyles.screenContainer, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.mainContent} />
        <Text style={{ marginTop: spacing.md, color: colors.mainContent }}>Loading progress...</Text>
      </SafeAreaView>
    );
  }

  const working = (progress as ProgressData | null) || newDailyProgress(new Date().toISOString().slice(0,10));

  return (
    <SafeAreaView style={appStyles.screenContainer}>
      <NavCardDisplay title=" ← Profile" onPress={() => navigation.navigate('Profile')} />
      <ScrollView style={appStyles.scrollView}>

        <View style={appStyles.contentOuter}>
          <LinearGradient colors={gradients.content as [string, string]} style={appStyles.gradientPanel}>
            <View style={appStyles.panelInner}>
              <Text style={typography.pageTitle}>Food Intake</Text>
              <View style={[appStyles.section, { backgroundColor: 'transparent' }]}>
                <Text style={typography.sectionTitle}>Progress</Text>
                <Text style={typography.sectionDescription}>Today&apos;s achieved calories vs goal.</Text>
                <View style={appStyles.cardList}>
                <CardDisplay
                  title="Food"
                  description={`Daily Calories ${progress?.achieved_target ?? 0}/${goals?.goal_target ?? 0} cal`}
                  children={
                    <ProgressBar current={progress?.achieved_target ?? 0} goal={goals?.goal_target ?? 0} />
                  }
                  right={<AppButton title="Quick Add From Database" size="lg" variant="primary" onPress={() => setShowGlobalSearch(true)}/>}
                />
                <CardDisplay
                  title="Water"
                  description={`Daily Water ${progress?.water_intake_ml || 0}/${goals?.water_target_ml || 0} ml`}
                  children={
                    <View style={appStyles.cardList}>
                      <ProgressBar current={progress?.water_intake_ml || 0} goal={goals?.water_target_ml || 0} />
                      <View style={{ flexDirection:'row', gap: spacing.sm, flexWrap:'wrap' }}>
                        {[250,500,750,1000].map(amt => (
                          <AppButton key={amt} title={"+"+amt+" ml"} size="sm" variant="secondary" onPress={async ()=> { await addWaterIntake(amt); await refreshAll(); }} />
                        ))}
                      </View>
                    </View>
                  }
                  right={<AppButton title="Water Intake" size="sm" variant="primary" onPress={() => navigation.navigate('Food Intake')} />}
                />
              </View>
              </View>
              <View style={[appStyles.section, { backgroundColor: 'transparent', marginTop: spacing.lg }]}>
                <Text style={typography.sectionTitle}>Meals</Text>
                <Text style={typography.sectionDescription}>Log meal times and calories for today.</Text>
                <View style={{ backgroundColor: 'transparent', marginTop: spacing.lg, gap: spacing.lg }}>
                  <MealEntryField
                    label="Morning Meal"
                    mealKey="morning"
                    timeValue={working.achieved_meal_time_morning || ''}
                    caloriesValue={working.achieved_meal_calories_morning ?? 0}
                    persistedItems={working.achieved_meal_items_morning}
                    onDataChanged={refreshAll}
                    onSave={async (time: string, cals: number) => {
                      await recordMeal('morning', cals, time);
                      await refreshAll();
                    }}
                    onDelete={async () => {
                      await clearMeal('morning');
                      await refreshAll();
                    }}
                  />
                  <MealEntryField
                    label="Noon Meal"
                    mealKey="noon"
                    timeValue={working.achieved_meal_time_noon || ''}
                    caloriesValue={working.achieved_meal_calories_noon ?? 0}
                    persistedItems={working.achieved_meal_items_noon}
                    onDataChanged={refreshAll}
                    onSave={async (time: string, cals: number) => {
                      await recordMeal('noon', cals, time);
                      await refreshAll();
                    }}
                    onDelete={async () => {
                      await clearMeal('noon');
                      await refreshAll();
                    }}
                  />
                  <MealEntryField
                    label="Evening Meal"
                    mealKey="evening"
                    timeValue={working.achieved_meal_time_evening || ''}
                    caloriesValue={working.achieved_meal_calories_evening ?? 0}
                    persistedItems={working.achieved_meal_items_evening}
                    onDataChanged={refreshAll}
                    onSave={async (time: string, cals: number) => {
                      await recordMeal('evening', cals, time);
                      await refreshAll();
                    }}
                    onDelete={async () => {
                      await clearMeal('evening');
                      await refreshAll();
                    }}
                  />
                </View>
              </View>
              <View style={[appStyles.section, { backgroundColor: 'transparent', marginTop: spacing.lg }]}>
                <Text style={typography.sectionTitle}>Snacks</Text>
                <Text style={typography.sectionDescription}>Add snacks throughout the day. You can edit each for calories & time. Use the database search for quick calorie lookup.</Text>
                <View style={{ backgroundColor: 'transparent', marginTop: spacing.lg, gap: spacing.lg }}>
                  {(working.achieved_snacks ?? []).map((raw: { time?: string; calories?: number; description?: string }, idx: number) => {
                    const s = raw;
                    return (
                      <MealEntryField
                        key={`snack-${idx}`}
                        label={`Snack ${idx + 1}`}
                        timeValue={s.time ?? ''}
                        caloriesValue={s.calories ?? 0}
                        descriptionValue={s.description}
                        onSave={async (time: string, cals: number, description?: string) => {

                          await updateSnack(idx, { time, calories: cals, description });
                          const refreshed = await loadAllUserData();
                          recomputeAndSet(refreshed.progress ?? null);
                        }}
                        onCancel={() => { }}
                        onDelete={async () => {
                              await clearMeal('snack', idx);
                              await refreshAll();
                            }}
                      />
                    );
                  })}
                  <MealEntryField
                    label="Add Snack"
                    timeValue={''}
                    caloriesValue={0}
                    onSave={async (time: string, cals: number, description?: string) => {
                      await recordMeal('snack', cals, time, description || '');
                      await refreshAll();
                    }}
                  />
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>
  <FoodSearchModal
        visible={showGlobalSearch}
        onCancel={() => setShowGlobalSearch(false)}
        onSelect={({ description, calories }) => {
          setPendingFood({ description, calories });
          setShowGlobalSearch(false);
          setShowTargetPicker(true);
        }}
      />
      {showTargetPicker && pendingFood && (
        <View style={{ position:'absolute', left:0, right:0, top:0, bottom:0, justifyContent:'center', alignItems:'center' }}>
          <View style={{ position:'absolute', left:0, right:0, top:0, bottom:0, backgroundColor:'rgba(0,0,0,0.4)' }} />
          <View style={{ backgroundColor: colors.subContent, padding: spacing.xl, borderRadius: radii.xl, width:'80%', gap: spacing.md }}>
            <Text style={typography.sectionTitle}>Add to</Text>
            {[
              { label: 'Morning Meal', key: 'morning' },
              { label: 'Noon Meal', key: 'noon' },
              { label: 'Evening Meal', key: 'evening' },
              { label: 'Snacks', key: 'snack' }
                ].map(opt => (
              <AppButton key={opt.key} title={opt.label} variant="primary" onPress={async () => {
                const nowTime = new Date().toTimeString().slice(0,5);
                if (opt.key === 'snack') {
                  await recordMeal('snack', pendingFood.calories, nowTime, pendingFood.description || '');
                } else if (opt.key === 'morning' || opt.key === 'noon' || opt.key === 'evening') {
                  await accumulateMealCalories(opt.key as 'morning'|'noon'|'evening', pendingFood.calories, nowTime);
                  await refreshAll();
                }
                setShowTargetPicker(false);
                setPendingFood(null);
              }} />
            ))}
            <AppButton title="Cancel" variant="ghost" onPress={() => { setShowTargetPicker(false); setPendingFood(null); }} />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

