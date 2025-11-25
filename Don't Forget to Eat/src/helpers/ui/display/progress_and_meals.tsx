import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../../constants/CSS/theme_context';
import { TimePickerModal } from './time_picker_modal';
import FoodSearchModal from './food_search_modal';
import { addMealFoodItem, removeMealFoodItem } from '../../../helpers/data_manager/data_manager';
import type { MealFoodItem } from '../../../constants/data_struct/user';
import AppButton from './app_button';

interface MealEntryFieldProps {
  label: string;
  timeValue: string;
  caloriesValue: number;
  onSave: (time: string, calories: number, description?: string) => void;
  onCancel?: () => void;
  onDelete?: () => void | Promise<void>;
  onDeleteItem?: () => void;
  descriptionValue?: string;

  mealKey?: 'morning' | 'noon' | 'evening';

  persistedItems?: MealFoodItem[];

  onDataChanged?: () => void | Promise<void>;
}

// UI for a single meal entry row including items, time, and calories
export function MealEntryField({ label, timeValue, caloriesValue, onSave, onCancel, onDelete, descriptionValue, mealKey, persistedItems, onDataChanged }: MealEntryFieldProps) {
  const { appStyles, typography, gradients, colors, spacing, radii } = useTheme();
  const [isEditing, setIsEditing] = useState(false);

  const nowHHMM = React.useMemo(() => {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }, []);
  const [time, setTime] = useState(timeValue && timeValue.length ? timeValue : nowHHMM);
  const [cals, setCals] = useState(String(caloriesValue));
  const [items, setItems] = useState<MealFoodItem[]>([]);

  React.useEffect(() => {
    if (isEditing) {
      setItems(persistedItems ? [...persistedItems] : []);
    }
  }, [isEditing, persistedItems]);

  React.useEffect(() => { if (!isEditing) { setTime(timeValue || nowHHMM); setCals(String(caloriesValue)); } }, [timeValue, caloriesValue, isEditing, nowHHMM]);
  const [showTime, setShowTime] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [desc, setDesc] = useState(descriptionValue || '');

  const totalFromItems = React.useMemo(() => items.reduce((s: number, i: MealFoodItem) => s + (i.calories || 0), 0), [items]);


  React.useEffect(() => {
    if (items.length) setCals(String(totalFromItems));
  }, [items, totalFromItems]);

  const handleSave = () => {
    setIsEditing(false);
    let parsed = parseInt(cals, 10) || 0;
    if (parsed < 0) parsed = 0;
    onSave(time, parsed, desc.trim() ? desc.trim() : undefined);
  };

  const handleCancel = () => {
    setTime(timeValue || nowHHMM);
    setCals(String(caloriesValue));
    setItems(persistedItems ? [...persistedItems] : []);
    setDesc(descriptionValue || '');
    setIsEditing(false);
    onCancel && onCancel();
  };

  async function deleteItems() {

    const current = persistedItems ? [...persistedItems] : [];

    setItems([]);
    setCals('0');


    if (mealKey && current.length > 0) {
      try {

        for (let i = current.length - 1; i >= 0; i--) {
          try {
            await removeMealFoodItem(mealKey, i);
          } catch (e) {

          }
        }
      } catch (e) {

      }
      onDataChanged && (await onDataChanged());
    }
  }

  return (
    <View style={appStyles.container}>
      <View style={[appStyles.headerRow, { gap: spacing.sm }]}>
        <Text style={appStyles.label}>{label}</Text>
        {!isEditing && (
          <View style={{ flexDirection:'row', gap: spacing.sm }}>
            {onDelete && <AppButton title="Delete" size="sm" variant="danger" onPress={async () => {
              await deleteItems();
              if (onDelete) await onDelete();
            }} />}
            <AppButton
              title="Edit"
              size="sm"
              variant="primary"
              onPress={() => setIsEditing(true)}
            />
          </View>
        )}
        {isEditing && (
          <View style={{ flexDirection:'row', gap: spacing.sm }}>
            <AppButton title="Save" size="sm" variant="primary" onPress={handleSave} />
            <AppButton title="Cancel" size="sm" variant="secondary" onPress={handleCancel} />
          </View>
        )}
      </View>
      <View style={appStyles.fieldsRow}>
        <View style={appStyles.fieldBlock}>
          <Text style={appStyles.smallLabel}>Time</Text>
          <TouchableOpacity
            disabled={!isEditing}
            onPress={() => setShowTime(true)}
            style={[appStyles.pillInput, !isEditing && appStyles.inputDisabled, { justifyContent:'center' }]}
          >
            <Text style={{ color: colors.mainContent }}>{time}</Text>
          </TouchableOpacity>
        </View>
        <View style={appStyles.fieldBlock}>
          <Text style={appStyles.smallLabel}>Calories {items.length ? '(auto total from items)' : ''}</Text>
          <TextInput
            value={cals}
            onChangeText={(v)=> { setCals(v); if (items.length) setItems([]); }}
            editable={isEditing}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={colors.descriptionText}
            style={[appStyles.pillInput, !isEditing && appStyles.inputDisabled]}
          />
          {isEditing && (
            <View style={{ marginTop: 8, alignSelf:'flex-start', flexDirection:'row', gap: spacing.sm }}>
              <AppButton title={items.length? 'Add More':'Add Food'} size="sm" variant="primary" onPress={() => setShowSearch(true)} />
              {items.length > 0 && (
                <AppButton title="Clear (local)" size="sm" variant="danger" onPress={async () => { await deleteItems(); setCals('0'); }} />
              )}
            </View>
          )}
        </View>
      </View>
      {isEditing && items.length > 0 && (
        <View style={{ gap: spacing.xs }}>
          <Text style={appStyles.smallLabel}>Items ({items.length})</Text>
          {items.map((it, idx) => (
            <View key={idx} style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', backgroundColor: colors.cardBackground, paddingVertical: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radii.md }}>
              <View style={{ flex:1 }}>
                <Text style={{ color: colors.mainContent, flexShrink:1 }} numberOfLines={2}>{it.description} — {it.calories} kcal</Text>
                {(it.protein_g || it.carbs_g || it.fat_g) && (
                  <Text style={{ fontSize:11, color: colors.descriptionText }}>
                    {it.protein_g !== undefined ? `P:${it.protein_g}g `: ''}
                    {it.carbs_g !== undefined ? `C:${it.carbs_g}g `: ''}
                    {it.fat_g !== undefined ? `F:${it.fat_g}g`: ''}
                  </Text>
                )}
              </View>
              <AppButton title="✕" size="sm" variant="danger" onPress={async () => {
                if (mealKey) {
                  try { await removeMealFoodItem(mealKey, idx); } catch {}
                  setItems(list => list.filter((_,i)=> i!==idx));
                  onDataChanged && onDataChanged();
                } else {
                  setItems(list => list.filter((_,i)=> i!==idx));
                }
              }} />
            </View>
          ))}
          <Text style={{ fontSize:12, color: colors.cardBackground, marginTop: spacing.xs }}>Total: {totalFromItems} kcal</Text>
        </View>
      )}
      {label.startsWith('Snack') && (
        <View style={{ marginTop: spacing.md }}>
          <Text style={appStyles.smallLabel}>Description (optional)</Text>
          <TextInput
            value={desc}
            onChangeText={setDesc}
            editable={isEditing}
            placeholder="e.g. handful of almonds"
            placeholderTextColor={colors.cardBackground}
            style={[appStyles.pillInput, !isEditing && appStyles.inputDisabled]}
          />
        </View>
      )}
      <TimePickerModal
        visible={showTime}
        initial={time}
        onCancel={() => setShowTime(false)}
        onConfirm={(t) => { setTime(t); setShowTime(false); }}
        title={`Select ${label} Time`}
      />
      <FoodSearchModal
        visible={showSearch}
        onCancel={() => setShowSearch(false)}
        onSelect={async ({ description, calories, protein_g, carbs_g, fat_g, fdcId }) => {
          const detectedMealKey = mealKey || (label.startsWith('Morning') ? 'morning' : label.startsWith('Noon') ? 'noon' : label.startsWith('Evening') ? 'evening' : null);
          const entry: MealFoodItem = { description, calories, protein_g, carbs_g, fat_g, fdcId };
          setItems(list => [...list, entry]);
          const now = new Date();
          setTime(`${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`);
          if (detectedMealKey) {
            try {
              if (detectedMealKey === 'morning' || detectedMealKey === 'noon' || detectedMealKey === 'evening') {
                await addMealFoodItem(detectedMealKey, entry, nowHHMM);
              }
            } catch {}
            if (onDataChanged) await onDataChanged();
          }
        }}
      />
    </View>
  );
}

interface ProgressBarProps { current: number; goal: number }
// Simple progress bar showing progress towards a numeric goal
export function ProgressBar({ current, goal }: ProgressBarProps) {

  const { appStyles, typography, gradients, colors, spacing, radii } = useTheme();
  const safeGoal = goal > 0 ? goal : 0;

  const ratio = safeGoal === 0 ? 0 : Math.min(1, current / safeGoal);
  const percent = Math.round(ratio * 100);
  return (
    <View style={appStyles.progressBar}>
      <View style={appStyles.headerRow}>
        <Text style={appStyles.subtitle}>
          {safeGoal === 0 ? 'Set a goal to begin' : `${percent}%`}
        </Text>
      </View>
      <View style={appStyles.track}>
        <View style={[appStyles.progressFill, { width: `${percent}%` }]} />
      </View>
    </View>
  );
}
