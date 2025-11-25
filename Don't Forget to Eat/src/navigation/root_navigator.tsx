import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { HomePage } from '../pages/home_page';
import { ProfilePage } from '../pages/profile_page';
import { FoodIntakePage } from '../pages/profile/_food_intake_page';
import { PersonalGoalsPage } from '../pages/profile/_personal_goals_page';
import { PersonalInfoPage } from '../pages/profile/_personal_info_page';
import { WaterIntakePage } from '../pages/profile/_water_intake_page';
import { MealHistoryPage } from '../pages/profile/_meal_history';
import { ResourcesPage } from '../pages/resources_page';
import { SettingsPage } from '../pages/settings_page';
import OnboardingPage from '../pages/home/_onboarding';
import { useTheme } from '../constants/CSS/theme_context';
import React, { useCallback, useEffect, useState } from 'react';
import { getUserData } from '../helpers/data_manager/data_manager';
import { AccountStatusContext } from './account_status_context';
import type { DrawerParamList } from '../constants/data_struct/data_interface';
  

const Drawer = createDrawerNavigator<DrawerParamList>();

export function RootNavigator() {
  const theme = useTheme();
  const { colors, spacing, radii, gradients,typography } = theme;

  const [checking, setChecking] = useState(true);
  const [needsSignup, setNeedsSignup] = useState(false);

  const evaluateAccount = useCallback(async () => {
    try {
      const data: any = await getUserData();
      const personal = data?.user_personal_data?.[0];
      const hasName = personal && typeof personal.name === 'string' && personal.name.trim() !== '' && personal.name !== 'User';
      const hasNonZero = personal && (personal.height > 0 || personal.weight > 0 || personal.age > 0);
      setNeedsSignup(!(hasName || hasNonZero));
    } catch (e) {
      console.warn('Account check failed, forcing signup flow', e);
      setNeedsSignup(true);
    } finally { setChecking(false); }
  }, []);

  useEffect(() => { evaluateAccount(); }, [evaluateAccount]);

  if (checking) {
    return (
      <View style={{ flex:1, justifyContent:'center', alignItems:'center', backgroundColor: colors.backgroundLight }}>
        <ActivityIndicator size="large" color={colors.mainContent} />
        <Text style={{ marginTop: spacing.md, color: colors.mainContent }}>Preparing...</Text>
      </View>
    );
  }

  return (
    <AccountStatusContext.Provider value={{ needsSignup, checking, recheck: evaluateAccount }}>
      <Drawer.Navigator
        initialRouteName={needsSignup ? 'Onboarding' : 'Home'}
        screenOptions={({ navigation, route }) => ({
          headerStyle: { backgroundColor: 'transparent', elevation: 0, shadowOpacity: 0 },
          headerTitleAlign: 'center',
          headerTitleStyle: { color: colors.mainContent, fontSize: 20, fontWeight: '600' },
          headerBackground: () => (
            <LinearGradient
              colors={gradients.background as [string, string]}
              style={{ flex:1, borderBottomWidth:5, borderBottomColor: colors.borderLight }}
              start={{ x:0, y:0 }}
              end={{ x:0, y:1 }}
            />
          ),
          headerLeft: () => needsSignup ? null : (
            <TouchableOpacity
              onPress={() => navigation.toggleDrawer()}
              style={{ marginLeft: spacing.lg, padding: spacing.sm, borderRadius: radii.md }}
            >
              <Text style={{ color: colors.mainContent, fontSize:24 }}>☰</Text>
            </TouchableOpacity>
          ),
          swipeEnabled: !needsSignup,
          drawerType: needsSignup ? 'back' : 'front',
          drawerStyle: { backgroundColor: colors.backgroundLight, width: needsSignup ? 0 : 280 },
          drawerLabelStyle: { textAlign: 'center', color: colors.mainContent, fontSize: 16 },
          drawerItemStyle: { borderRadius: radii.md, marginHorizontal: spacing.sm, marginVertical: spacing.xs },
          drawerActiveBackgroundColor: colors.borderLight,
          drawerInactiveTintColor: colors.mainContent,
        })}
      >
        
        <Drawer.Screen name="Home" component={HomePage} options={{ drawerItemStyle: needsSignup ? { height: 0 } : undefined }} />
        <Drawer.Screen name="Onboarding" component={OnboardingPage} options={{ drawerItemStyle: { height: 0 }, drawerLabel: () => null }} />
        <Drawer.Screen name="Profile" component={ProfilePage} options={{ drawerItemStyle: needsSignup ? { height: 0 } : undefined }} />
        <Drawer.Screen name="Personal Info" component={PersonalInfoPage} options={{ drawerItemStyle: { height: 0 }, drawerLabel: () => null }} />
        <Drawer.Screen name="Resources" component={ResourcesPage} options={{ drawerItemStyle: needsSignup ? { height: 0 } : undefined }} />
        <Drawer.Screen name="Settings" component={SettingsPage} options={{ drawerItemStyle: needsSignup ? { height: 0 } : undefined }} />
        <Drawer.Screen name="Personal Goals" component={PersonalGoalsPage} options={{ drawerItemStyle: { height: 0 }, drawerLabel: () => null }} />
        <Drawer.Screen name="Food Intake" component={FoodIntakePage} options={{ drawerItemStyle: { height: 0 }, drawerLabel: () => null }} />
        <Drawer.Screen name="Water Intake" component={WaterIntakePage} options={{ drawerItemStyle: { height: 0 }, drawerLabel: () => null }} />
        <Drawer.Screen name="Meal History" component={MealHistoryPage} options={{ drawerItemStyle: { height: 0 }, drawerLabel: () => null }} />
      </Drawer.Navigator>
      
    </AccountStatusContext.Provider>
  );
}
