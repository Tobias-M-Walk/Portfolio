
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator, StyleSheet, Modal } from 'react-native';
import AppButton from './app_button';
import { useTheme } from '../../../constants/CSS/theme_context';
import { searchFoods, getCachedFoodDetails, FoodSearchItem, FoodNutrient } from '../../services/usda_fdc';

export interface FoodSearchModalProps {
  visible: boolean;
  onCancel: () => void;
  onSelect: (item: { description: string; calories: number; protein_g?: number; carbs_g?: number; fat_g?: number; fdcId?: number }) => void;
}

// Modal UI for searching USDA FDC food items and selecting one
export default function FoodSearchModal({ visible, onCancel, onSelect }: FoodSearchModalProps) {
  const { colors, spacing, radii, mode } = useTheme();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<FoodSearchItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [debugUrl, setDebugUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      setQuery('');
      setResults([]);
      setMessage(null);
      setLoading(false);
      setDebugUrl(null);
    }
  }, [visible]);

  async function runSearch() {
    const q = query.trim();
    if (!q) { setMessage('Type a search term first'); return; }
    setLoading(true);
    setMessage(null);
    try {
      if (__DEV__) setDebugUrl('POST /fdc/v1/foods/search (masked)');
      const res = await searchFoods(q, 20, 1);
      const sorted = [...res].sort((a,b) => (b.score ?? 0) - (a.score ?? 0) || a.description.localeCompare(b.description));
      setResults(sorted);
      if (!sorted.length) setMessage('No results — try different terms');
    } catch (e) {
      console.warn('Food search failed', e);
      setMessage('Search failed. Check connection / key.');
    } finally {
      setLoading(false);
    }
  }



  // Runtime check: does item include the convenience energyKcal field?
  const hasEnergyKcal = (i: FoodSearchItem): i is FoodSearchItem & { energyKcal: number } => {
    const maybe = (i as Partial<FoodSearchItem>).energyKcal;
    return typeof maybe === 'number';
  };

  async function selectFood(item: FoodSearchItem) {
    if (hasEnergyKcal(item) && item.foodNutrients) {
      const macros = extractMacros(item.foodNutrients);
      const kcal = item.energyKcal;
      onSelect({ description: item.description, calories: kcal, ...macros, fdcId: item.fdcId });
      return;
    }
    try {
      const details = await getCachedFoodDetails(item.fdcId);
      let kcal = 0;
        let macros = { protein_g: undefined as number | undefined, carbs_g: undefined as number | undefined, fat_g: undefined as number | undefined };
        if (details?.foodNutrients?.length) {
          const byId = details.foodNutrients.find((n: FoodNutrient) => n.nutrientId === 1008);
          const byName = !byId && details.foodNutrients.find((n: FoodNutrient) => /energy|calori/i.test(n.nutrientName));
          const byUnit = (!byId && !byName) && details.foodNutrients.find((n: FoodNutrient) => /kcal/i.test(n.unitName));
          const found = byId || byName || byUnit;
          if (found && typeof found.value === 'number') kcal = Math.round(/kj/i.test(found.unitName) ? found.value / 4.184 : found.value);
          macros = extractMacros(details.foodNutrients as FoodNutrient[]);
        }
      onSelect({ description: item.description, calories: kcal, ...macros, fdcId: item.fdcId });
    } catch (e) {
      console.warn('Failed to get food details', e);
      onSelect({ description: item.description, calories: 0, fdcId: item.fdcId });
    }
  }

  function extractMacros(nutrients: FoodNutrient[]) {
    const findVal = (ids: number[], regex?: RegExp) => {
      const hit = nutrients.find(n => ids.includes(n.nutrientId)) || (regex ? nutrients.find(n => regex.test(n.nutrientName)) : null);
      if (hit && typeof hit.value === 'number') return hit.value;
      return undefined;
    };

    return {
      protein_g: findVal([1003], /protein/i),
      carbs_g: findVal([1005], /carb|carbohydrate/i),
      fat_g: findVal([1004], /fat/i),
    };
  }

  const themed = React.useMemo(() => {
    const baseText = { color: colors.mainContent };
    const subtleText = { color: colors.descriptionText };
    return StyleSheet.create({
      containerCenter: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
      backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
      modalCard: { position: 'absolute', left: 16, right: 16, top: 70, bottom: 70, padding: spacing.lg, backgroundColor: colors.subContent, borderRadius: radii.xl, borderWidth:1, borderColor: colors.borderLight, gap: spacing.lg },
      row: { flexDirection:'row', alignItems:'center', gap: spacing.sm },
      searchInput: { flex:1, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.subContent, color: colors.mainContent },

      resultsWrapper: { flex:1 },
      debugText: { fontSize: 11, marginBottom: spacing.xs, color: colors.descriptionText },
      messageText: { marginBottom: spacing.sm, fontSize: 14, fontWeight:'500', ...baseText },
      countText: { marginBottom: spacing.xs, fontSize: 12, ...subtleText },
      resultItem: { paddingVertical: spacing.sm, borderBottomWidth:1, borderBottomColor: colors.borderLight },
      resultTitle: { fontWeight:'600', ...baseText },
      resultMeta: { marginTop: 4, fontSize:12, ...subtleText },
      resultKcal: { marginTop:2, fontSize:12, ...baseText },
      noResultsText: { ...subtleText },
      footer: { alignItems:'flex-end', marginTop: spacing.md },
      closeBtn: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
      closeBtnText: { ...baseText, fontSize:14 },
    });
  }, [colors, spacing, radii, mode]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={themed.containerCenter}>
        <TouchableOpacity style={themed.backdrop} activeOpacity={1} onPress={onCancel} />
        <View style={themed.modalCard}>
          <View style={themed.row}>
            <TextInput
              placeholder="Search foods (e.g., banana, chicken)"
              value={query}
              onChangeText={setQuery}
              style={themed.searchInput}
              returnKeyType="search"
              placeholderTextColor={colors.descriptionText}
              onSubmitEditing={runSearch}
            />
            <AppButton title="Search" size="sm" variant="primary" onPress={runSearch} />
          </View>
          <View style={themed.resultsWrapper}>
            {__DEV__ && debugUrl && <Text style={themed.debugText}>{debugUrl}</Text>}
            {loading && <ActivityIndicator color={colors.mainContent} />}
            {!loading && message && <Text style={themed.messageText}>{message}</Text>}
            {!loading && !message && results.length > 0 && (
              <Text style={themed.countText}>{results.length} result{results.length !== 1 ? 's' : ''}</Text>
            )}
            {!loading && results.length > 0 && (
              <FlatList
                data={results}
                keyExtractor={i => String(i.fdcId)}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <TouchableOpacity onPress={() => selectFood(item)} style={themed.resultItem}>
                    <Text style={themed.resultTitle}>{item.description}</Text>
                    <Text style={themed.resultMeta}>
                      {(item.brandOwner ? item.brandOwner + ' • ' : '') + item.dataType + (item.servingSize ? ` • ${item.servingSize}${item.servingSizeUnit ?? ''}` : '')}
                    </Text>
                    {hasEnergyKcal(item) && (
                      <Text style={themed.resultKcal}>{item.energyKcal} cal</Text>
                    )}
                  </TouchableOpacity>
                )}
              />
            )}
            {!loading && !message && results.length === 0 && (
              <Text style={themed.noResultsText}>No results yet. Try searching above.</Text>
            )}
          </View>
          <View style={themed.footer}>
            <AppButton title="Close" size="sm" variant="secondary" onPress={onCancel} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

