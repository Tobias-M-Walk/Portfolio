import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, ActivityIndicator  } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../constants/CSS/theme_context';
import { DisclaimerPanel } from '../helpers/ui/navigation/disclaimer_panel';
import { usePersonalData, useGoalsData, useProgressData } from '../helpers/data_manager/use_user_data';
import { loadAllUserData } from '../helpers/data_manager/data_manager';
import AppButton from '../helpers/ui/display/app_button';
import { ProgressBar } from '../helpers/ui/display/progress_and_meals';
import { useContext } from 'react';
import { AccountStatusContext } from '../navigation/account_status_context';
import { useFocusEffect } from '@react-navigation/native';
import { CardDisplay } from '../helpers/ui/display/card_display';

export function HomePage({navigation}: {navigation: StackNavigationProp<any>}) {
  const { appStyles, typography, gradients, colors, spacing, radii } = useTheme();

  const { data: personal, loading: loadingPersonal, reload: reloadPersonal, setData: setPersonal } = usePersonalData();
  const { data: goals, loading: loadingGoals, reload: reloadGoals, setData: setGoals } = useGoalsData();
  const { data: progress, loading: loadingProgress, reload: reloadProgress, setData: setProgress } = useProgressData();
  const accountCtx = useContext(AccountStatusContext);
  
  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      loadAllUserData().then(all => {
        if (!mounted) return;
        setPersonal(all.personal);
        setGoals(all.goals);
        setProgress(all.progress);
      }).catch(()=>{});
      return () => { mounted = false; };
    }, [setPersonal, setGoals, setProgress])
  );

  const loading = loadingPersonal || loadingGoals || loadingProgress;
  const [deleting, setDeleting] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  

  if (loading) {
    return (
      <SafeAreaView style={[appStyles.screenContainer, { justifyContent:'center', alignItems:'center' }]}> 
        <ActivityIndicator size="large" color={colors.mainContent} />
        <Text style={{ marginTop: spacing.md, color: colors.mainContent }}>Loading profile...</Text>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={appStyles.screenContainer}>
      <ScrollView style={appStyles.scrollView}>
        <View style={appStyles.contentOuter}>
          <LinearGradient
            colors={gradients.content as [string, string]}
            style={appStyles.gradientPanel}
            >
            <View style={appStyles.panelInner}>
              <View style={appStyles.cardList}>
                <CardDisplay
                  title="About Don't Forget to Eat"
                  children={
                    <>
                    <Text style={typography.paragraph}>
                      Don't Forget to Eat is a food and beverage tracking assistant, designed to help maintain healthy eating habits by providing timely reminders and monitoring daily intake.
                    </Text>

                    <Text style={typography.paragraph}>
                      The goal is not weight management, but rather to help you maintain consistent and healthy eating patterns through:
                    </Text>
                    <View style={appStyles.bulletList}>
                      <Text style={typography.bulletItem}>• Custom meal time reminders</Text>
                      <Text style={typography.bulletItem}>• Daily intake tracking</Text>
                      <Text style={typography.bulletItem}>• Personalized goals setting</Text>
                      <Text style={typography.bulletItem}>• Progress monitoring</Text>
                    </View>
                    </>
                    }
                  
                />
                <CardDisplay
                  title="Today's Progress - Daily Water"
                  description={`Daily Water ${progress?.water_intake_ml || 0}/${goals?.water_target_ml || 0} ml`}
                  children={
                    <ProgressBar current={progress?.water_intake_ml || 0} goal={goals?.water_target_ml || 0} />
                    }
                  right={<AppButton title="Edit" size="sm" variant="primary" onPress={() => navigation.navigate('Water Intake')} />}
                />
                <CardDisplay
                  title="Today's Progress - Daily Calories"
                  description={`Daily Calories ${progress?.achieved_target ?? 0}/${goals?.goal_target ?? 0} cal`}
                  children={
                    <ProgressBar current={progress?.achieved_target ?? 0} goal={goals?.goal_target ?? 0} />
                  }
                  right={<AppButton title="Edit" size="sm" variant="primary" onPress={() => navigation.navigate('Food Intake')} />}
                />
              </View>
              <DisclaimerPanel />
            </View>
          </LinearGradient>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
