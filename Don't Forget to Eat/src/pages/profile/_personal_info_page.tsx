import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../constants/CSS/theme_context';
import { savePersonalData } from '../../helpers/data_manager/data_manager';
import { usePersonalData } from '../../helpers/data_manager/use_user_data';
import type { PersonalData } from '../../constants/data_struct/data_interface';
import { useNavigation } from '@react-navigation/native';
import type { DrawerParamList } from '../../constants/data_struct/data_interface';
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import {NavCardDisplay } from '../../helpers/ui/display/card_display';
import {EditableNumberField} from '../../helpers/ui/InputFields/edit_number_field';
import { EditableTextField } from '../../helpers/ui/InputFields/edit_text_field';
import { SelectField } from '../../helpers/ui/InputFields/select_field';

const genderOptions = ['Male', 'Female', 'Other'];
const objectiveOptions = ['Maintain', 'Lose', 'Gain'];

export function PersonalInfoPage() {

  const { appStyles, typography, colors, gradients, spacing, radii } = useTheme();
  const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>();
  const { data, setData, loading, reload } = usePersonalData();
  const working: PersonalData = data ?? { name: '', height: 0, weight: 0, age: 0 };

  // display-safe values for inputs (components expect non-undefined primitives)
  const displayName = working.name ?? '';
  const displayHeight = working.height ?? 0;
  const displayWeight = working.weight ?? 0;
  const displayAge = working.age ?? 0;
  const displayGenderTitle = working.gender ? (working.gender === 'male' ? 'Male' : working.gender === 'female' ? 'Female' : 'Other') : '';
  const displayObjectiveTitle = working.objective ? (working.objective === 'maintain' ? 'Maintain' : working.objective === 'lose' ? 'Lose' : 'Gain') : '';

  const mapGender = (g: string): PersonalData['gender'] | undefined => {
    if (!g) return undefined;
    const lower = g.toLowerCase();
    if (lower === 'male') return 'male';
    if (lower === 'female') return 'female';
    return 'other';
  };

  const mapObjective = (o: string): PersonalData['objective'] | undefined => {
    if (!o) return undefined;
    const lower = o.toLowerCase();
    if (lower === 'maintain') return 'maintain';
    if (lower === 'lose') return 'lose';
    return 'gain';
  };

  if (loading) {
    return (
      <SafeAreaView style={[appStyles.screenContainer, { justifyContent:'center', alignItems:'center' }]}>
        <ActivityIndicator size="large" color={colors.mainContent} />
        <Text style={{ marginTop: spacing.md, color: colors.mainContent }}>Loading personal info...</Text>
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
                <Text style={typography.pageTitle}>Personal Information</Text>
                <EditableTextField label="Name" value={displayName} onSave={async (v: string) => { const updated: PersonalData = { ...working, name: v }; setData(updated); try { await savePersonalData(updated); } catch (e) { console.error('Failed saving personal data', e); Alert.alert('Error', 'Failed to save'); } }} onCancel={()=>{}} />
                <EditableNumberField label="Height (cm)" value={displayHeight} min={0} max={300} onSave={async (v: number) => { const updated: PersonalData = { ...working, height: v }; setData(updated); try { await savePersonalData(updated); } catch (e) { console.error('Failed saving personal data', e); Alert.alert('Error', 'Failed to save'); } }} />
                <EditableNumberField label="Weight (kg)" value={displayWeight} min={0} max={500} onSave={async (v: number) => { const updated: PersonalData = { ...working, weight: v }; setData(updated); try { await savePersonalData(updated); } catch (e) { console.error('Failed saving personal data', e); Alert.alert('Error', 'Failed to save'); } }} />
                <EditableNumberField label="Age" value={displayAge} min={0} max={130} onSave={async (v: number) => { const updated: PersonalData = { ...working, age: v }; setData(updated); try { await savePersonalData(updated); } catch (e) { console.error('Failed saving personal data', e); Alert.alert('Error', 'Failed to save'); } }} />
                <SelectField
                    label="Gender"
                    title={displayGenderTitle}
                    options={genderOptions}
                    onSave={async (g: string) => {
                      const mapped = mapGender(g);
                      const updated: PersonalData = { ...working, gender: mapped };
                      setData(updated);
                      try {
                        await savePersonalData(updated);
                      } catch (e) {
                        Alert.alert('Error', 'Failed to save');
                      }
                    }}
                  />
                  <SelectField
                    label="Objective"
                    title={displayObjectiveTitle}
                    options={objectiveOptions}
                    onSave={async (o: string) => {
                      const mapped = mapObjective(o);
                      const updated: PersonalData = { ...working, objective: mapped };
                      setData(updated);
                      try {
                        await savePersonalData(updated);
                      } catch (e) {
                        Alert.alert('Error', 'Failed to save');
                      }
                    }}
                  />
            </View>
          </LinearGradient>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}






