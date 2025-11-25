import type { PersonalData } from '../../constants/data_struct/data_interface';
import { getGoalsData, saveGoalsData } from '../data_manager/data_manager';
//https://reference.medscape.com/calculator/846/mifflin-st-jeor-equation
// Formula for Mifflin-St Jeor Equation
// Females: (10*weight [kg]) + (6.25*height [cm]) – (5*age [years]) – 161
// Males: (10*weight [kg]) + (6.25*height [cm]) – (5*age [years]) + 5

// Estimate daily calories from personal data (returns 0 when incomplete)
export function estimateDailyCalories(personal: PersonalData | null | undefined): number {
  if (!personal || !personal.height || !personal.weight || !personal.age) return 0;
  const { gender = 'other', height, weight, age, objective = 'maintain' } = personal;

  let bmrBase = 10 * weight + 6.25 * height - 5 * age;
  const genderAdjustment = gender === 'male' ? 5 : gender === 'female' ? -161 : -80;
  const bmr = bmrBase + genderAdjustment;

  const maintenance = bmr * 1.35;
  let target = maintenance;
  if (objective === 'lose') target = maintenance * 0.85;
  else if (objective === 'gain') target = maintenance * 1.15;
  return Math.round(target);
}

// Default water target (ml) derived from weight
export function defaultWaterTargetMl(personal: PersonalData | null | undefined): number {
  if (!personal || !personal.weight) return 2000;
  return Math.round(personal.weight * 35);
}

// Compute estimate and save it to goals (updates goal_target)
export async function estimateAndSaveDailyCalories(personal: PersonalData | null | undefined): Promise<number> {
  const estimate = estimateDailyCalories(personal);
  if (!estimate) return 0;

  try {
    const existing = await getGoalsData();
    const updated = existing ? { ...existing, goal_target: estimate } : { goal_target: estimate };
    await saveGoalsData(updated as any);
  } catch (e) {
    console.error('estimateAndSaveDailyCalories failed', e);
  }
  return estimate;
}
