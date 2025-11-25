import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../constants/CSS/theme_context';
import { useProgressData, useGoalsData } from '../../helpers/data_manager/use_user_data';
import { WaterIntakeCard } from '../../helpers/ui/display/water_intake_ui';
import AppButton from '../../helpers/ui/display/app_button';
import { addWaterIntake } from '../../helpers/data_manager/data_manager';
import { NavCardDisplay } from '../../helpers/ui/display/card_display';
import { useNavigation } from '@react-navigation/native';
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import type { DrawerParamList } from '../../constants/data_struct/data_interface';

export function WaterIntakePage() {
  const { appStyles, typography, gradients, colors, spacing } = useTheme();
  const { data: progress, loading: loadingProgress, reload } = useProgressData();
  const { data: goals, loading: loadingGoals } = useGoalsData();
  const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>();
  const loading = loadingProgress || loadingGoals;

  if (loading) {
    return (
      <SafeAreaView style={[appStyles.screenContainer, { justifyContent: 'center', alignItems: 'center' }]}>        
        <ActivityIndicator size="large" color={colors.mainContent} />
        <Text style={{ marginTop: spacing.md, color: colors.mainContent }}>Loading hydration...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={appStyles.screenContainer}>
      <NavCardDisplay title=" ← Profile" onPress={() => navigation.navigate('Profile')} />
      <ScrollView style={appStyles.scrollView}>
        <View style={appStyles.contentOuter}>
          <LinearGradient colors={gradients.content as [string, string]} style={appStyles.gradientPanel}>
            <View style={appStyles.panelInner}>
              <Text style={typography.pageTitle}>Water Intake</Text>
              <View style={[appStyles.section, { backgroundColor: 'transparent', marginTop: spacing.lg }]}>
                <Text style={typography.sectionTitle}>Hydration</Text>
                <Text style={typography.sectionDescription}>
                  Track your water intake towards today's target.
                  {goals?.water_target_ml ? ` Goal: ${goals.water_target_ml} ml.` : ''}
                </Text>
                <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
                  <WaterIntakeCard
                    currentMl={progress?.water_intake_ml || 0}
                    targetMl={goals?.water_target_ml || 0}
                    onUpdated={async () => { await reload(); }}
                  />
                  <Text style={[typography.cardDescription, { marginTop: spacing.xs }]}>
                    {goals?.water_target_ml ? `${Math.min(100, Math.round(((progress?.water_intake_ml||0)/goals.water_target_ml)*100))}% of goal reached` : 'No water goal set'}
                  </Text>
                  <View style={{ flexDirection:'row', flexWrap:'wrap', gap: spacing.sm }}>
                    {[250,500,750,1000].map(amt => (
                      <AppButton key={amt} title={`+${amt} ml`} size="sm" variant="primary" onPress={async ()=> { await addWaterIntake(amt); await reload(); }} />
                    ))}
                  </View>
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default WaterIntakePage;