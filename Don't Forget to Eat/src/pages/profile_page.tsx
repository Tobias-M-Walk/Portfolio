import React, {useState, useCallback } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../constants/CSS/theme_context';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { usePersonalData, useGoalsData, useProgressData } from '../helpers/data_manager/use_user_data';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContext } from 'react';
import { AccountStatusContext } from '../navigation/account_status_context';
import { useFocusEffect } from '@react-navigation/native';
import { ProgressBar } from '../helpers/ui/display/progress_and_meals';
import { loadAllUserData } from '../helpers/data_manager/data_manager';
import type { DrawerParamList } from '../constants/data_struct/data_interface';
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import AppButton from '../helpers/ui/display/app_button';
import { CardDisplay } from '../helpers/ui/display/card_display';

export function ProfilePage() {
  const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>();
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
          <LinearGradient colors={gradients.content as [string, string]} style={appStyles.gradientPanel}>
            <View style={appStyles.panelInner}>
              <Text style={typography.pageTitle}>Profile Overview</Text>
              <View style={appStyles.cardList}>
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
                <CardDisplay
                  title="Personal Information"
                  description={personal ? `Name: ${personal.name || '—'} | H: ${personal?.height ?? '—'}cm | W: ${personal?.weight ?? '—'}kg | Age: ${personal?.age ?? '—'}| Gender: ${personal?.gender ?? '—'}| Objective: ${personal?.objective ?? '—'}`  : 'No data'}
                  right={<AppButton title="Edit" size="sm" variant="primary" onPress={() => navigation.navigate('Personal Info')} />}
                />
                <CardDisplay
                  title="Personal Goals"
                  description={goals ? `Target: ${goals.goal_target} cal | Meals: ${goals.goal_meal_time_morning ?? '—'}/${goals.goal_meal_time_noon ?? '—'}/${goals.goal_meal_time_evening ?? '—'}` : 'No goals set'}
                  right={<AppButton title="Edit" size="sm" variant="primary" onPress={() => navigation.navigate('Personal Goals')} />}
                />
                <CardDisplay
                  title="Food Intake"
                  description={progress ? `Today: ${progress.achieved_target ?? 0} cal | Times: ${progress.achieved_meal_time_morning ?? '—'}/${progress.achieved_meal_time_noon ?? '—'}/${progress.achieved_meal_time_evening ?? '—'}` : 'No intake logged'}
                  right={<AppButton title="Edit" size="sm" variant="primary" onPress={() => navigation.navigate('Food Intake')} />}
                />
                {goals?.water_target_ml !== undefined && (
                  <CardDisplay
                    title="Water Intake"
                    description={`Water: ${progress?.water_intake_ml || 0}/${goals.water_target_ml} ml (${goals.water_target_ml ? Math.min(100, Math.round(((progress?.water_intake_ml||0)/goals.water_target_ml)*100)) : 0}%)`}
                    right={<AppButton title="Edit" size="sm" variant="primary" onPress={() => navigation.navigate('Water Intake')} />}
                  />
                )}
                <CardDisplay
                  title="Meal History"
                  description={'View previous days\' totals'}
                  right={<AppButton title="View" size="sm" variant="primary" onPress={() => navigation.navigate('Meal History')} />}
                />
              </View>
              <View style={{ marginTop: spacing.xl }}>
                <AppButton
                  title={deleting ? 'Deleting...' : 'Delete Profile'}
                  variant="danger"
                  disabled={deleting}
                  onPress={() => { if (!deleting) setConfirmVisible(true); }}
                />
              </View> 
            </View> 
          </LinearGradient>
        </View>
      </ScrollView>
      {confirmVisible && (
        <View pointerEvents="auto" style={{ position:'absolute', top:0, left:0, right:0, bottom:0, backgroundColor:'rgba(0,0,0,0.45)', justifyContent:'center', alignItems:'center', padding: spacing.xl }}>
          <View style={{ backgroundColor: colors.cardBackground, padding: spacing.xl, borderRadius: radii.lg, width:'100%', maxWidth:420, gap: spacing.lg, borderWidth:2, borderColor: colors.borderLight }}>
            <View style={{ gap: spacing.sm }}>
              <Text style={[typography.cardTitle, { textAlign:'center' }]}>Delete Profile</Text>
              <Text style={[typography.cardDescription, { textAlign:'center' }]}>All your profile data (personal info, goals, progress) will be removed. App content (site pages) stays.</Text>
            </View>
            <View style={{ flexDirection:'row', gap: spacing.md }}>
              <AppButton title="Cancel" variant="secondary" size="sm" onPress={()=> setConfirmVisible(false)} style={{ flex:1, justifyContent:'center' }} />
              <AppButton title={deleting? 'Deleting...' : 'Yes, Delete'} variant="danger" size="sm" disabled={deleting} onPress={async ()=> {
                if (deleting) return; setDeleting(true);
                try { await AsyncStorage.removeItem('@user_data'); } catch {}
                try { setPersonal && setPersonal(null); } catch {}
                try { setGoals && setGoals(null); } catch {}
                try { setProgress && setProgress(null); } catch {}
                try { await accountCtx?.recheck(); } catch {}
                setConfirmVisible(false);
                navigation.dispatch(
                  CommonActions.reset({ index: 0, routes: [{ name: 'Onboarding' }] })
                );
                setDeleting(false);
              }} style={{ flex:1, justifyContent:'center' }} />
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}