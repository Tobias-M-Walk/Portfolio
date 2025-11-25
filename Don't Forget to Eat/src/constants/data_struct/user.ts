// User-related data types
export interface PersonalData {
  name?: string;
  height?: number; // in cm
  weight?: number; // in kg
  age?: number;
  gender?: 'male' | 'female' | 'other';
  objective?: 'maintain' | 'lose' | 'gain';
}

export interface GoalsData {
  goal_target: number; // daily calories
  goal_meal_time_morning?: string; // HH:MM
  goal_meal_time_noon?: string;
  goal_meal_time_evening?: string;
  water_target_ml?: number;
}

export interface Snack {
  id?: string;
  time: string; // HH:MM or ISO time
  calories: number;
  description?: string;
  createdAt?: string; // ISO datetime
}

export interface MealFoodItem {
  id?: string;
  fdcId?: number;
  description: string;
  calories: number;
  protein_g?: number;
  carbs_g?: number;
  fat_g?: number;
  createdAt?: string;
}

export interface ProgressData {
  date: string; // YYYY-MM-DD

  achieved_target: number;

  achieved_meal_time_morning?: string;
  achieved_meal_time_noon?: string;
  achieved_meal_time_evening?: string;

  achieved_meal_calories_morning?: number;
  achieved_meal_calories_noon?: number;
  achieved_meal_calories_evening?: number;
  achieved_snacks: Snack[]; // prefer non-optional array

  water_intake_ml?: number;

  achieved_meal_items_morning?: MealFoodItem[];
  achieved_meal_items_noon?: MealFoodItem[];
  achieved_meal_items_evening?: MealFoodItem[];
}

export interface UserData {
  schemaVersion: number; // required for migrations
  user_personal_data: PersonalData[];
  user_goals_data: GoalsData[];
  user_progress_data: ProgressData[];
  user_preferences_data?: Record<string, unknown>;
}
// User-related data types
export interface PersonalData {
  name?: string;
  height?: number;   // in cm
  weight?: number;   // in kg
  age?: number;
  gender?: 'male'|'female'|'other';
  objective?: 'maintain'|'lose'|'gain';
}

export interface GoalsData {
  goal_target: number; // daily calories
  goal_meal_time_morning?: string;
  goal_meal_time_noon?: string;
  goal_meal_time_evening?: string;
  water_target_ml?: number;
}

export interface Snack {
  id?: string; // optional UUID for stable identity
  time: string; // HH:MM or ISO time
  calories: number;
  description?: string;
  createdAt?: string; // ISO datetime
}

export interface MealFoodItem {
  id?: string;
  fdcId?: number;
  description: string;
  calories: number;
  protein_g?: number;
  carbs_g?: number;
  fat_g?: number;
  createdAt?: string;
}

export interface ProgressData {
  date: string; // YYYY-MM-DD 

  achieved_target: number;

  achieved_meal_time_morning?: string;
  achieved_meal_time_noon?: string;
  achieved_meal_time_evening?: string;

  achieved_meal_calories_morning?: number;
  achieved_meal_calories_noon?: number;
  achieved_meal_calories_evening?: number;
  achieved_snacks: Snack[]; // prefer non-optional array

  water_intake_ml?: number;

  achieved_meal_items_morning?: MealFoodItem[];
  achieved_meal_items_noon?: MealFoodItem[];
  achieved_meal_items_evening?: MealFoodItem[];
}

export interface UserData {
  schemaVersion: number; // required
  user_personal_data: PersonalData[]; // expect array (may be empty)
  user_goals_data: GoalsData[];
  user_progress_data: ProgressData[];
  user_preferences_data?: Record<string, unknown>; 
}

