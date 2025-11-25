import React from 'react';
import { HomePage } from '../../../pages/home_page';
import { ProfilePage } from '../../../pages/profile_page';
import { FoodIntakePage } from '../../../pages/profile/_food_intake_page';
import { PersonalGoalsPage } from '../../../pages/profile/_personal_goals_page';
import { MealHistoryPage } from '../../../pages/profile/_meal_history';
import { ResourcesPage } from '../../../pages/resources_page';
import { SettingsPage } from '../../../pages/settings_page';

export function DrawerScreens({ Drawer }: { Drawer: any }) {
  return (
    <>
      <Drawer.Screen name="Home" component={HomePage} />
      <Drawer.Screen name="Profile" component={ProfilePage} />
      <Drawer.Screen name="Food Intake" component={FoodIntakePage} />
      <Drawer.Screen name="Personal Goals" component={PersonalGoalsPage} />
      <Drawer.Screen name="Meal History" component={MealHistoryPage} />
      <Drawer.Screen name="Resources" component={ResourcesPage} />
      <Drawer.Screen name="Settings" component={SettingsPage} />
    </>
  );
}

