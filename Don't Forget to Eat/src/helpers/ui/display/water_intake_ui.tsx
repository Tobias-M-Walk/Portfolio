import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useTheme } from '../../../constants/CSS/theme_context';
import { addWaterIntake, loadAllUserData } from '../../../helpers/data_manager/data_manager';
import AppButton from './app_button';
import { ProgressBar } from './progress_and_meals';

interface WaterIntakeProps {
  currentMl?: number;
  targetMl?: number;
  onUpdated?: () => void;
  autoLoad?: boolean;
}

// Card component showing water intake progress and quick-add actions
export const WaterIntakeCard: React.FC<WaterIntakeProps> = ({ currentMl, targetMl, onUpdated, autoLoad }) => {
  const { colors, spacing, radii, typography } = useTheme();
  const [customOpen, setCustomOpen] = useState(false);
  const [customValue, setCustomValue] = useState('');
  const [internalCurrent, setInternalCurrent] = useState<number>(currentMl ?? 0);
  const [internalTarget, setInternalTarget] = useState<number>(targetMl ?? 2000);
  const effectiveCurrent = currentMl ?? internalCurrent;
  const effectiveTarget = (targetMl ?? internalTarget) || 0;
  const pct = effectiveTarget > 0 ? Math.min(100, Math.round((effectiveCurrent / effectiveTarget) * 100)) : 0;

  const loadAll = useCallback(async () => {
    if (!autoLoad) return;
    try {
      const all = await loadAllUserData();
      setInternalCurrent(all.progress?.water_intake_ml || 0);
      setInternalTarget(all.goals?.water_target_ml || (targetMl ?? 2000));
    } catch {}
  }, [autoLoad, targetMl]);

  useEffect(() => { if (autoLoad) loadAll(); }, [autoLoad, loadAll]);

  useEffect(() => { if (currentMl !== undefined) setInternalCurrent(currentMl); }, [currentMl]);
  useEffect(() => { if (targetMl !== undefined) setInternalTarget(targetMl); }, [targetMl]);

  async function handleAdd(amount: number) {
    await addWaterIntake(amount);
    if (autoLoad) {
      await loadAll();
    } else {
      setInternalCurrent(c => c + amount);
    }
    onUpdated && onUpdated();
  }

  async function handleCustomSave() {
    const v = parseInt(customValue, 10);
    if (isNaN(v) || v <= 0) { setCustomOpen(false); setCustomValue(''); return; }
    await handleAdd(v);
    setCustomOpen(false);
    setCustomValue('');
  }

  return (
    <View style={[styles.card, { backgroundColor: 'transparent', borderColor: colors.borderLight }]}>
      <Text style={[typography.sectionTitle]}>Water Intake</Text>
      <Text style={typography.paragraph}>{effectiveCurrent} / {effectiveTarget} ml ({pct}%)</Text>
      <ProgressBar current={effectiveCurrent} goal={effectiveTarget} />
      <View style={styles.buttonRow}>
        {[250, 500, 750].map(a => (
          <AppButton key={a} title={"+"+a} size="sm" variant="primary" onPress={() => handleAdd(a)} />
        ))}
        <AppButton title={customOpen? 'Hide':'Custom'} size="sm" variant="primary" onPress={() => setCustomOpen(o => !o)} />
      </View>
      {customOpen && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <TextInput
            value={customValue}
            onChangeText={t => setCustomValue(t.replace(/[^0-9]/g, ''))}
            keyboardType="numeric"
            placeholder="ml"
            placeholderTextColor={colors.descriptionText}
            style={{ flex:1, backgroundColor: colors.subContent, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radii.md, color: colors.mainContent }}
          />
          <AppButton title="Add" size="sm" variant="primary" onPress={handleCustomSave} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderWidth: 1, padding: 16, borderRadius: 16, gap: 12 },
  progressBar: { height: 12, borderRadius: 8, overflow: 'hidden' },
  buttonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1 },
});
