import AsyncStorage from '@react-native-async-storage/async-storage';
import defaultUserData from '../../constants/data/userdata.json';
import defaultSitePages from '../../constants/data/sitepages.json';
import type {
  UserData,
  SitePages,
  PersonalData,
  GoalsData,
  ProgressData,
  MealFoodItem,
  Snack
} from '../../constants/data_struct/data_interface';

const CURRENT_SCHEMA_VERSION = 1;
const KEY_USER_DATA = '@user_data';
const KEY_SITE_PAGES = '@site_pages';

let _writeQueue: Promise<void> = Promise.resolve();

// Serialize writes to avoid lost-write races.
function enqueueWrite<T>(fn: () => Promise<T>): Promise<T> {
  const p = _writeQueue.then(() => fn());
  _writeQueue = p.then(() => undefined).catch(() => undefined);
  return p;
}

// Upgrade stored user data to CURRENT_SCHEMA_VERSION; return original when no changes.
function migrateUserData(data: UserData): UserData {
  const v = data.schemaVersion ?? 0;
  if (v >= CURRENT_SCHEMA_VERSION) return data;

  let updated = { ...data } as UserData;
  let changed = false;

  if (v < 1) {
    if (Array.isArray(updated.user_progress_data)) {
      updated.user_progress_data = updated.user_progress_data.map((p) => ({
        ...p,
        achieved_snacks: Array.isArray(p.achieved_snacks)
          ? p.achieved_snacks.map((s) => ({ ...s }))
          : p.achieved_snacks,
      }));
    }
    updated.schemaVersion = 1;
    changed = true;
  }

  return changed ? updated : data;
}

const EMPTY_USER_DATA: UserData = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  user_personal_data: [],
  user_goals_data: [],
  user_progress_data: [],
  user_preferences_data: {} as Record<string, unknown>
} as UserData;

// Create a new daily ProgressData object for the given date.
export function newDailyProgress(date: string): ProgressData {
  return {
    date,
    achieved_target: 0,
    achieved_meal_time_morning: '',
    achieved_meal_time_noon: '',
    achieved_meal_time_evening: '',
    achieved_meal_calories_morning: 0,
    achieved_meal_calories_noon: 0,
    achieved_meal_calories_evening: 0,
    achieved_snacks: [],
    water_intake_ml: 0,
  } as ProgressData;
}

// Upsert ProgressData into user_progress_data and keep newest first.
function upsertProgress(full: UserData, progress: ProgressData) {
  if (!Array.isArray(full.user_progress_data)) full.user_progress_data = [];
  const idx = full.user_progress_data.findIndex((p) => p && p.date === progress.date);
  if (idx === 0) {
    full.user_progress_data[0] = progress;
  } else if (idx > 0) {
    full.user_progress_data.splice(idx, 1);
    full.user_progress_data.unshift(progress);
  } else {
    full.user_progress_data.unshift(progress);
  }
}

// Read user data, run migrations, persist only on version change.
export async function getUserData(): Promise<UserData> {
  try {
    const jsonValue = await AsyncStorage.getItem(KEY_USER_DATA);
    if (jsonValue != null) {
      const parsed = JSON.parse(jsonValue) as UserData;
      const migrated = migrateUserData(parsed);
      const parsedVersion = parsed.schemaVersion ?? 0;
      const migratedVersion = migrated.schemaVersion ?? 0;
      if (migratedVersion !== parsedVersion) {
        await enqueueWrite(() => _storeUserDataImmediate(migrated));
      }
      return migrated;
    }
    return EMPTY_USER_DATA;
  } catch (e) {
    console.error('Error reading user data:', e);
    return EMPTY_USER_DATA;
  }
}

// Immediate write used by the queue.
async function _storeUserDataImmediate(userData: UserData): Promise<void> {
  const jsonValue = JSON.stringify(userData);
  await AsyncStorage.setItem(KEY_USER_DATA, jsonValue);
}

// Store user data via the write queue.
export async function storeUserData(userData: UserData): Promise<void> {
  try {
    await enqueueWrite(() => _storeUserDataImmediate(userData));
  } catch (e) {
    console.error('Error storing user data:', e);
  }
}

// Update top-level user data with partial updates.
export async function updateUserData(updates: Partial<UserData>): Promise<void> {
  try {
    const currentData = await getUserData();
    const updatedData = { ...currentData, ...updates };
    await storeUserData(updatedData);
  } catch (e) {
    console.error('Error updating user data:', e);
  }
}

// Store initial default user data if none exists.
export async function storeInitialUserData(): Promise<void> {
  try {
    const existingData = await AsyncStorage.getItem(KEY_USER_DATA);
    if (existingData === null) {
      const toStore = { schemaVersion: CURRENT_SCHEMA_VERSION, ...(defaultUserData as Record<string, unknown>) } as UserData;
      await storeUserData(toStore);
    }
  } catch (e) {
    console.error('Error storing initial user data:', e);
  }
}

// Remove the user data key.
export async function clearUserData(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY_USER_DATA);
  } catch (e) {
    console.error('Error clearing user data:', e);
  }
}

// Remove keys with known user/site prefixes.
export async function wipeAllUserData(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const targetPrefixes = ['@user_', '@site_'];
    const toRemove = keys.filter((k) => targetPrefixes.some((p) => k.startsWith(p)));
    if (toRemove.length) {
      await AsyncStorage.multiRemove(toRemove);
    }
  } catch (e) {
    console.error('Error wiping all user data keys:', e);
  }
}

// Hard reset app data except keys in allowList.
export async function hardResetAllAppData(allowList: string[] = []): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const toRemove = keys.filter((k) => !allowList.includes(k));
    if (toRemove.length) {
      console.log('Hard reset removing keys:', toRemove);
      await AsyncStorage.multiRemove(toRemove);
    } else {
      console.log('Hard reset found no keys to remove');
    }
  } catch (e) {
    console.error('Error during hard reset of app data:', e);
  }
}

// Read raw stored user JSON (for debugging).
export async function debugReadRawUserData(): Promise<any> {
  try {
    const raw = await AsyncStorage.getItem(KEY_USER_DATA);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error('debugReadRawUserData failed', e);
    return null;
  }
}

// Dump all AsyncStorage key/values (for debugging).
export async function debugDumpAll(): Promise<Record<string, string | null>> {
  const out: Record<string, string | null> = {};
  try {
    const keys = await AsyncStorage.getAllKeys();
    if (keys.length === 0) return out;
    const entries = await AsyncStorage.multiGet(keys);
    entries.forEach(([k, v]) => {
      out[k] = v;
    });
  } catch (e) {
    console.error('debugDumpAll failed', e);
  }
  return out;
}

// Reset user data to EMPTY_USER_DATA defaults.
export async function resetUserDataToDefaults(): Promise<void> {
  try {
    await storeUserData(EMPTY_USER_DATA);
  } catch (e) {
    console.error('Error resetting user data to defaults:', e);
  }
}

// Return the first PersonalData entry or null.
export async function getPersonalData(): Promise<PersonalData | null> {
  try {
    const full = await getUserData();
    const first = full?.user_personal_data?.[0];
    return first ? (first as PersonalData) : null;
  } catch (e) {
    console.error('Error getting personal data:', e);
    return null;
  }
}

// Save personal data into user data (first slot).
export async function savePersonalData(personal: PersonalData): Promise<void> {
  try {
    const full = await getUserData();
    if (!Array.isArray(full.user_personal_data)) full.user_personal_data = [];
    full.user_personal_data[0] = personal;
    await storeUserData(full);
  } catch (e) {
    console.error('Error saving personal data:', e);
    throw e;
  }
}

// Return the first GoalsData entry or null.
export async function getGoalsData(): Promise<GoalsData | null> {
  try {
    const full = await getUserData();
    const first = full?.user_goals_data?.[0];
    return first ? (first as GoalsData) : null;
  } catch (e) {
    console.error('Error getting goals data:', e);
    return null;
  }
}

// Save goals data into user data (first slot).
export async function saveGoalsData(goals: GoalsData): Promise<void> {
  try {
    const full = await getUserData();
    if (!Array.isArray(full.user_goals_data)) full.user_goals_data = [];
    full.user_goals_data[0] = goals;
    await storeUserData(full);
  } catch (e) {
    console.error('Error saving goals data:', e);
    throw e;
  }
}

// Return the first ProgressData entry or null.
export async function getProgressData(): Promise<ProgressData | null> {
  try {
    const full = await getUserData();
    const first = full?.user_progress_data?.[0];
    return first ? (first as ProgressData) : null;
  } catch (e) {
    console.error('Error getting progress data:', e);
    return null;
  }
}

// Save progress data using upsert to preserve history.
export async function saveProgressData(progress: ProgressData): Promise<void> {
  try {
    const full = await getUserData();
    upsertProgress(full, progress);
    await storeUserData(full);
  } catch (e) {
    console.error('Error saving progress data:', e);
    throw e;
  }
}

// Record a meal/snack entry and update totals; upsert progress.
export async function recordMeal(
  meal: 'morning' | 'noon' | 'evening' | 'snack',
  calories: number,
  time: string,
  dateOrDescription?: string | undefined,
  maybeDescription?: string
): Promise<void> {
  try {
    const requestedDate =
      typeof dateOrDescription === 'string' && meal !== 'snack' && maybeDescription === undefined
        ? dateOrDescription
        : todayISO();
    const full = await getUserData();
    if (!Array.isArray(full.user_progress_data)) full.user_progress_data = [];

    let progress = full.user_progress_data.find((p) => p && p.date === requestedDate) as ProgressData | undefined;
    if (!progress) {
      progress = newDailyProgress(requestedDate);
    }

    if (meal === 'snack') {
      const description = typeof dateOrDescription === 'string' ? dateOrDescription : maybeDescription || '';
      if (!Array.isArray(progress.achieved_snacks)) progress.achieved_snacks = [];
      progress.achieved_snacks.push({
        time,
        calories: typeof calories === 'number' ? Math.max(0, calories) : 0,
        description,
      });
    } else {
      const timeField =
        meal === 'morning'
          ? 'achieved_meal_time_morning'
          : meal === 'noon'
          ? 'achieved_meal_time_noon'
          : 'achieved_meal_time_evening';
      const calField =
        meal === 'morning'
          ? 'achieved_meal_calories_morning'
          : meal === 'noon'
          ? 'achieved_meal_calories_noon'
          : 'achieved_meal_calories_evening';

  type TimeField = 'achieved_meal_time_morning' | 'achieved_meal_time_noon' | 'achieved_meal_time_evening';
  type CalField = 'achieved_meal_calories_morning' | 'achieved_meal_calories_noon' | 'achieved_meal_calories_evening';
  const tf = timeField as TimeField;
  const cf = calField as CalField;
  (progress as ProgressData)[tf] = time;
  (progress as ProgressData)[cf] = typeof calories === 'number' ? Math.max(0, calories) : 0;
    }

    const m1 = typeof progress.achieved_meal_calories_morning === 'number' ? progress.achieved_meal_calories_morning : 0;
    const m2 = typeof progress.achieved_meal_calories_noon === 'number' ? progress.achieved_meal_calories_noon : 0;
    const m3 = typeof progress.achieved_meal_calories_evening === 'number' ? progress.achieved_meal_calories_evening : 0;
    const snackTotal = Array.isArray(progress.achieved_snacks)
    ? progress.achieved_snacks.reduce((sum: number, s: Snack) => sum + (typeof s.calories === 'number' ? s.calories : 0), 0)
    : 0;
    progress.achieved_target = m1 + m2 + m3 + snackTotal;

    upsertProgress(full, progress);
    await storeUserData(full);
  } catch (e) {
    console.error('Error recording meal:', e);
    throw e;
  }
}

// Add calories to a meal total and update timestamp if missing.
export async function accumulateMealCalories(
  meal: 'morning' | 'noon' | 'evening',
  addCalories: number,
  time?: string,
  date?: string
): Promise<void> {
  if (!addCalories || addCalories <= 0) return;
  const requestedDate = date ?? todayISO();
  const full = await getUserData();
  if (!Array.isArray(full.user_progress_data)) full.user_progress_data = [];
  let progress = full.user_progress_data.find((p) => p && p.date === requestedDate) as ProgressData | undefined;
  if (!progress) progress = newDailyProgress(requestedDate);
  const calField = meal === 'morning' ? 'achieved_meal_calories_morning' : meal === 'noon' ? 'achieved_meal_calories_noon' : 'achieved_meal_calories_evening';
  const timeField = meal === 'morning' ? 'achieved_meal_time_morning' : meal === 'noon' ? 'achieved_meal_time_noon' : 'achieved_meal_time_evening';
  type CalField = 'achieved_meal_calories_morning' | 'achieved_meal_calories_noon' | 'achieved_meal_calories_evening';
  type TimeField = 'achieved_meal_time_morning' | 'achieved_meal_time_noon' | 'achieved_meal_time_evening';
  const cf = calField as CalField;
  const tf = timeField as TimeField;
  const prev = (progress as ProgressData)[cf] ?? 0;
  (progress as ProgressData)[cf] = prev + addCalories;
  if (time && !(progress as ProgressData)[tf]) (progress as ProgressData)[tf] = time;
  const m1 = progress.achieved_meal_calories_morning || 0;
  const m2 = progress.achieved_meal_calories_noon || 0;
  const m3 = progress.achieved_meal_calories_evening || 0;
  const snackTotal = Array.isArray(progress.achieved_snacks) ? progress.achieved_snacks.reduce((s: number, sn: Snack) => s + (sn.calories || 0), 0) : 0;
  progress.achieved_target = m1 + m2 + m3 + snackTotal;
  upsertProgress(full, progress);
  await storeUserData(full);
}

// Add a MealFoodItem to a meal list and update totals.
export async function addMealFoodItem(
  meal: 'morning' | 'noon' | 'evening',
  item: MealFoodItem,
  time?: string,
  date?: string
): Promise<void> {
  const requestedDate = date ?? todayISO();
  const full = await getUserData();
  if (!Array.isArray(full.user_progress_data)) full.user_progress_data = [];
  let progress = full.user_progress_data.find((p) => p && p.date === requestedDate) as ProgressData | undefined;
  if (!progress) progress = newDailyProgress(requestedDate);
  const listField = meal === 'morning' ? 'achieved_meal_items_morning' : meal === 'noon' ? 'achieved_meal_items_noon' : 'achieved_meal_items_evening';
  const calField = meal === 'morning' ? 'achieved_meal_calories_morning' : meal === 'noon' ? 'achieved_meal_calories_noon' : 'achieved_meal_calories_evening';
  const timeField = meal === 'morning' ? 'achieved_meal_time_morning' : meal === 'noon' ? 'achieved_meal_time_noon' : 'achieved_meal_time_evening';
  type ListField = 'achieved_meal_items_morning' | 'achieved_meal_items_noon' | 'achieved_meal_items_evening';
  type CalField = 'achieved_meal_calories_morning' | 'achieved_meal_calories_noon' | 'achieved_meal_calories_evening';
  type TimeField = 'achieved_meal_time_morning' | 'achieved_meal_time_noon' | 'achieved_meal_time_evening';
  const lf = listField as ListField;
  const cf = calField as CalField;
  const tf = timeField as TimeField;
  if (!Array.isArray((progress as ProgressData)[lf])) (progress as ProgressData)[lf] = [] as MealFoodItem[];
  ((progress as ProgressData)[lf] as MealFoodItem[]).push(item);
  (progress as ProgressData)[cf] = ((progress as ProgressData)[lf] as MealFoodItem[]).reduce((s: number, it: MealFoodItem) => s + (it.calories || 0), 0);
  if (time && !(progress as ProgressData)[tf]) (progress as ProgressData)[tf] = time;
  const m1 = progress.achieved_meal_calories_morning || 0;
  const m2 = progress.achieved_meal_calories_noon || 0;
  const m3 = progress.achieved_meal_calories_evening || 0;
  const snackTotal = Array.isArray(progress.achieved_snacks) ? progress.achieved_snacks.reduce((s: number, sn: Snack) => s + (sn.calories || 0), 0) : 0;
  progress.achieved_target = m1 + m2 + m3 + snackTotal;
  upsertProgress(full, progress);
  await storeUserData(full);
}

// Remove a MealFoodItem by index and update totals.
export async function removeMealFoodItem(meal: 'morning' | 'noon' | 'evening', index: number, date?: string): Promise<void> {
  const requestedDate = date ?? todayISO();
  const full = await getUserData();
  if (!Array.isArray(full.user_progress_data)) full.user_progress_data = [];
  let progress = full.user_progress_data.find((p) => p && p.date === requestedDate) as ProgressData | undefined;
  if (!progress) return;
  const listField = meal === 'morning' ? 'achieved_meal_items_morning' : meal === 'noon' ? 'achieved_meal_items_noon' : 'achieved_meal_items_evening';
  const calField = meal === 'morning' ? 'achieved_meal_calories_morning' : meal === 'noon' ? 'achieved_meal_calories_noon' : 'achieved_meal_calories_evening';
  type ListField = 'achieved_meal_items_morning' | 'achieved_meal_items_noon' | 'achieved_meal_items_evening';
  type CalField = 'achieved_meal_calories_morning' | 'achieved_meal_calories_noon' | 'achieved_meal_calories_evening';
  const lf = listField as ListField;
  const cf = calField as CalField;
  const items = (progress as ProgressData)[lf] as MealFoodItem[] | undefined;
  if (!items) return;
  (progress as ProgressData)[lf] = items.filter((_, i) => i !== index);
  (progress as ProgressData)[cf] = ((progress as ProgressData)[lf] as MealFoodItem[]).reduce((s: number, it: MealFoodItem) => s + (it.calories || 0), 0);
  const m1 = progress.achieved_meal_calories_morning || 0;
  const m2 = progress.achieved_meal_calories_noon || 0;
  const m3 = progress.achieved_meal_calories_evening || 0;
  const snackTotal = Array.isArray(progress.achieved_snacks) ? progress.achieved_snacks.reduce((s: number, sn: Snack) => s + (sn.calories || 0), 0) : 0;
  progress.achieved_target = m1 + m2 + m3 + snackTotal;
  upsertProgress(full, progress);
  await storeUserData(full);
}

// Add water intake to today's progress and persist.
export async function addWaterIntake(ml: number, date?: string): Promise<void> {
  try {
    const requestedDate = date ?? todayISO();
    const full = await getUserData();
    if (!Array.isArray(full.user_progress_data)) full.user_progress_data = [];
    let progress = full.user_progress_data.find((p) => p && p.date === requestedDate) as ProgressData | undefined;
    if (!progress) progress = newDailyProgress(requestedDate);
    if (typeof progress.water_intake_ml !== 'number') progress.water_intake_ml = 0;
    const safe = Math.max(0, ml || 0);
    progress.water_intake_ml += safe;
    upsertProgress(full, progress);
    await storeUserData(full);
  } catch (e) {
    console.error('Error adding water intake:', e);
    throw e;
  }
}

// Clear a meal or snack (optionally remove specific snack index).
export async function clearMeal(meal: 'morning' | 'noon' | 'evening' | 'snack', dateOrIndex?: string | number): Promise<void> {
  try {
    const requestedDate = typeof dateOrIndex === 'string' ? dateOrIndex : todayISO();
    const full = await getUserData();
    if (!Array.isArray(full.user_progress_data)) full.user_progress_data = [];

    let progress = full.user_progress_data.find((p) => p && p.date === requestedDate) as ProgressData | undefined;
    if (!progress) return;

    if (meal === 'snack') {
      if (typeof dateOrIndex === 'number') {
        if (Array.isArray(progress.achieved_snacks)) {
          progress.achieved_snacks = progress.achieved_snacks.filter((_: any, i: number) => i !== dateOrIndex);
        }
      } else {
        progress.achieved_snacks = [];
      }
    } else {
      const timeField = meal === 'morning' ? 'achieved_meal_time_morning' : meal === 'noon' ? 'achieved_meal_time_noon' : 'achieved_meal_time_evening';
      const calField = meal === 'morning' ? 'achieved_meal_calories_morning' : meal === 'noon' ? 'achieved_meal_calories_noon' : 'achieved_meal_calories_evening';
  type TimeField = 'achieved_meal_time_morning' | 'achieved_meal_time_noon' | 'achieved_meal_time_evening';
  type CalField = 'achieved_meal_calories_morning' | 'achieved_meal_calories_noon' | 'achieved_meal_calories_evening';
  const tf = timeField as TimeField;
  const cf = calField as CalField;
  (progress as ProgressData)[tf] = '';
  (progress as ProgressData)[cf] = 0;
    }

    const m1 = typeof progress.achieved_meal_calories_morning === 'number' ? progress.achieved_meal_calories_morning : 0;
    const m2 = typeof progress.achieved_meal_calories_noon === 'number' ? progress.achieved_meal_calories_noon : 0;
    const m3 = typeof progress.achieved_meal_calories_evening === 'number' ? progress.achieved_meal_calories_evening : 0;
    const snackTotal = Array.isArray(progress.achieved_snacks)
        ? progress.achieved_snacks.reduce((sum: number, s: Snack) => sum + (typeof s.calories === 'number' ? s.calories : 0), 0)
        : 0;
    progress.achieved_target = m1 + m2 + m3 + snackTotal;

    upsertProgress(full, progress);
    await storeUserData(full);
  } catch (e) {
    console.error('Error clearing meal:', e);
    throw e;
  }
}

// Ensure today's progress exists and return it.
export async function ensureTodayProgress(): Promise<ProgressData> {
  const full = await getUserData();
  if (!Array.isArray(full.user_progress_data)) full.user_progress_data = [];
  const today = todayISO();
  let progress = full.user_progress_data.find((p) => p?.date === today) as ProgressData | undefined;
  if (!progress) {
    progress = newDailyProgress(today);
    upsertProgress(full, progress);
    await storeUserData(full);
  } else {
    upsertProgress(full, progress);
  }
  return progress;
}

// Update a snack entry by index and refresh totals.
export async function updateSnack(index: number, patch: Partial<{ time: string; calories: number; description: string }>): Promise<void> {
  const full = await getUserData();
  if (!Array.isArray(full.user_progress_data)) full.user_progress_data = [];
  let progress = full.user_progress_data.find((p) => !!p) as ProgressData | undefined;
  if (!progress) progress = newDailyProgress(todayISO());
  if (!Array.isArray(progress.achieved_snacks)) progress.achieved_snacks = [];
  if (!progress.achieved_snacks[index]) progress.achieved_snacks[index] = { time: '', calories: 0 };
  progress.achieved_snacks[index] = { ...progress.achieved_snacks[index], ...patch };
  const m1 = progress.achieved_meal_calories_morning || 0;
  const m2 = progress.achieved_meal_calories_noon || 0;
  const m3 = progress.achieved_meal_calories_evening || 0;
  const snackTotal = progress.achieved_snacks.reduce((s: number, sn: Snack) => s + (sn.calories || 0), 0);
  progress.achieved_target = m1 + m2 + m3 + snackTotal;
  upsertProgress(full, progress);
  await storeUserData(full);
}

// Return progress summary (current, goal, percent).
export async function getProgressSummary(): Promise<{ current: number; goal: number; percent: number }> {
  try {
    const [progress, goals] = await Promise.all([getProgressData(), getGoalsData()]);
    const current = typeof progress?.achieved_target === 'number' ? progress.achieved_target : 0;
    const goal = typeof goals?.goal_target === 'number' ? goals.goal_target : 0;
    const percent = goal === 0 ? 0 : Math.round((current / goal) * 100);
    return { current, goal, percent };
  } catch (e) {
    console.error('Error getting progress summary:', e);
    return { current: 0, goal: 0, percent: 0 };
  }
}

// Load personal, goals and progress in parallel (progress ensures today's entry).
export async function loadAllUserData(): Promise<{ personal: PersonalData | null; goals: GoalsData | null; progress: ProgressData | null }> {
  try {
    const [personal, goals, progress] = await Promise.all([
      getPersonalData().catch(() => null),
      getGoalsData().catch(() => null),
      ensureTodayProgress()
        .catch(() => null)
        .then((p) => (p ? p : getProgressData())),
    ]);
    return {
      personal: personal || null,
      goals: goals || null,
      progress: (await progress) || null,
    };
  } catch (e) {
    console.error('loadAllUserData failed', e);
    return { personal: null, goals: null, progress: null };
  }
}

// Read site pages data or fallback to defaults.
export async function getIndexData(): Promise<SitePages> {
  try {
    const jsonValue = await AsyncStorage.getItem(KEY_SITE_PAGES);
    return jsonValue != null ? (JSON.parse(jsonValue) as SitePages) : (defaultSitePages as SitePages);
  } catch (e) {
    console.error('Error reading site pages:', e);
    return defaultSitePages as SitePages;
  }
}

// Store site pages data.
export async function storeIndexData(data: SitePages): Promise<void> {
  try {
    const jsonValue = JSON.stringify(data);
    await AsyncStorage.setItem(KEY_SITE_PAGES, jsonValue);
  } catch (e) {
    console.error('Error storing site pages:', e);
  }
}

// Type guard for SitePages.
export function isValidSitePages(data: unknown): data is SitePages {
  return typeof data === 'object' && data !== null && 'site_pages' in data && Array.isArray((data as SitePages).site_pages);
}

// Helper: return today's date in YYYY-MM-DD.
function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
