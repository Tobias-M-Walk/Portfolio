import React, { useContext } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../constants/CSS/theme_context';
import type { PersonalData } from '../../constants/data_struct/data_interface';
import { useNavigation } from '@react-navigation/native';
import AppButton from '../../helpers/ui/display/app_button';
import { TextInput } from 'react-native';
import { savePersonalData, saveGoalsData } from '../../helpers/data_manager/data_manager';
import { usePersonalData } from '../../helpers/data_manager/use_user_data';
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import type { DrawerParamList } from '../../constants/data_struct/data_interface';
import { AccountStatusContext } from '../../navigation/account_status_context';
import { estimateDailyCalories, defaultWaterTargetMl } from '../../helpers/services/calorie_goals';

export default function OnboardingPage() {
  const { appStyles, typography, colors, spacing, radii } = useTheme();
  const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>();
  const accountCtx = useContext(AccountStatusContext);
  const { data: personal, setData: setPersonal } = usePersonalData();
  const [saving, setSaving] = React.useState(false);
  const [temp, setTemp] = React.useState<{ name: string; height: string; weight: string; age: string; gender: string; objective: string }>({
    name: personal?.name || '',
    height: personal?.height?.toString() || '',
    weight: personal?.weight?.toString() || '',
    age: personal?.age?.toString() || '',
    gender: personal?.gender || 'other',
    objective: personal?.objective || 'maintain'
  });

  const allValid = temp.name.trim().length > 0 && [temp.height, temp.weight, temp.age].every(v => /^\d+$/.test(v) && parseInt(v,10) > 0);

  async function handleSave() {
    if (!allValid || saving) return;
    setSaving(true);
    try {
  const g = (val: string | undefined): PersonalData['gender'] => (val === 'male' || val === 'female' || val === 'other') ? val : undefined;
  const o = (val: string | undefined): PersonalData['objective'] => (val === 'maintain' || val === 'lose' || val === 'gain') ? val : 'maintain';
  const payload: PersonalData = { name: temp.name.trim(), height: parseInt(temp.height,10), weight: parseInt(temp.weight,10), age: parseInt(temp.age,10), gender: g(temp.gender), objective: o(temp.objective) };
  await savePersonalData(payload);
  setPersonal(payload);
  const calorieTarget = estimateDailyCalories(payload);
  const waterTarget = defaultWaterTargetMl(payload);
      await saveGoalsData({
        goal_target: calorieTarget,
        goal_meal_time_morning: '08:00',
        goal_meal_time_noon: '12:00',
        goal_meal_time_evening: '18:00',
        water_target_ml: waterTarget,
      });
  await accountCtx?.recheck();
    } catch (e) {
      console.warn('Failed to save initial personal data', e);
    } finally {
      setSaving(false);
    }
    navigation.navigate('Home' );
  }

  return (
    <SafeAreaView style={appStyles.screenContainer}>
      <View style={{ flex:1, justifyContent:'center', alignItems:'center', padding: spacing.xl, gap: spacing.lg }}>
        <View style={{ alignItems:'center' }}>
          <Text style={typography.pageTitle}>Welcome</Text>
          <Text style={[typography.cardDescription, { textAlign:'center', marginTop: spacing.md }]}>Enter a few details to get started. You can change these later.</Text>
        </View>
        <View style={{ alignSelf:'stretch', gap: spacing.md }}>
          {([['Name','name','default'],['Height (cm)','height','numeric'],['Weight (kg)','weight','numeric'],['Age','age','numeric']] as const).map(([label,key,kb])=> (
            <View key={key} style={{ gap: spacing.xs }}>
              <Text style={{ fontSize:16, fontWeight:'600', color: colors.mainContent }}>{label}</Text>
                <TextInput
                value={temp[key as keyof typeof temp]}
                onChangeText={(v)=> setTemp(t=> ({...t,[key]: kb==='numeric'? v.replace(/[^0-9]/g,''): v }))}
                placeholder={label}
                keyboardType={kb==='numeric'? 'numeric':'default'}
                placeholderTextColor={colors.mainContent}
                style={{ backgroundColor: colors.subContent, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radii.md, color: colors.mainContent, fontSize:16 }}
              />
            </View>
          ))}
          <View style={{ gap: spacing.xs }}>
            <Text style={{ fontSize:16, fontWeight:'600', color: colors.mainContent }}>Gender</Text>
            <View style={{ flexDirection:'row', gap: spacing.sm }}>
              {(['male','female','other'] as const).map(g => (
                <AppButton key={g} title={g.charAt(0).toUpperCase()+g.slice(1)} size="sm" variant={temp.gender===g? 'primary':'secondary'} onPress={()=> setTemp(t=> ({...t, gender: g}))} />
              ))}
            </View>
          </View>
          <View style={{ gap: spacing.xs }}>
            <Text style={{ fontSize:16, fontWeight:'600', color: colors.mainContent }}>Objective</Text>
            <View style={{ flexDirection:'row', gap: spacing.sm, flexWrap:'wrap' }}>
              {([['Maintain','maintain'],['Lose','lose'],['Gain','gain']] as const).map(([label,val]) => (
                <AppButton key={val} title={label} size="sm" variant={temp.objective===val? 'primary':'secondary'} onPress={()=> setTemp(t=> ({...t, objective: val}))} />
              ))}
            </View>
          </View>
        </View>
        <AppButton title={saving? 'Saving...' : 'Save & Continue'} onPress={handleSave} disabled={!allValid || saving} variant="primary" />
        {personal && (
          <AppButton title="Skip (Use Existing)" variant="secondary" size="sm" onPress={()=> accountCtx?.recheck()} />
        )}
      </View>
    </SafeAreaView>
  );
}
