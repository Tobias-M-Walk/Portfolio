
import React, { useState, useEffect, useRef } from 'react';
import { Modal, View, Text, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, Theme } from '../../../constants/CSS/theme_context';
import AppButton from './app_button';
import ListItem from './list_item';

export interface TimePickerModalProps {
  visible: boolean;
  initial?: string;
  onConfirm: (time: string) => void;
  onCancel: () => void;
  title?: string;
}

function buildRanges(): { hours: number[]; minutes: number[] } {
  return {
    hours: Array.from({ length: 24 }, (_, i) => i),
    minutes: Array.from({ length: 60 }, (_, i) => i),
  };
}

// Modal time picker that allows selecting hour and minute
export const TimePickerModal: React.FC<TimePickerModalProps> = ({ visible, initial, onConfirm, onCancel, title = 'Select Time' }) => {
  const { colors, gradients, typography, spacing, radii } = useTheme();
  const ranges = buildRanges();
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  useEffect(() => {
    if (visible) {
      if (initial && /^\d{2}:\d{2}$/.test(initial)) {
        const [h, m] = initial.split(':').map(n => parseInt(n, 10));
        const now = new Date();

        if (!isNaN(h)) setHours(h);
  else setHours(now.getHours());
  if (!isNaN(m)) setMinutes(m);
  else setMinutes(now.getMinutes());
      } else {

        const now = new Date();
        setHours(now.getHours());
        setMinutes(now.getMinutes());
      }
    }
  }, [visible, initial]);

  const confirm = () => {
    onConfirm(`${hours.toString().padStart(2,'0')}:${minutes.toString().padStart(2,'0')}`);
  };

  const styles = useMemoizedStyles({ colors, spacing, radii });
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <LinearGradient colors={gradients.content as [string,string]} style={styles.card}>
          <Text style={typography.pageTitle}>{title}</Text>
          <View style={styles.selectorsRow}>
            <TimeColumn visible={visible} label="Hours" value={hours} setValue={setHours} range={ranges.hours} />
            <TimeColumn visible={visible} label="Minutes" value={minutes} setValue={setMinutes} range={ranges.minutes} />
          </View>
          <View style={styles.actionsRow}>
            <AppButton title="Cancel" size="sm" variant="secondary" onPress={onCancel} />
            <AppButton title="Confirm" size="sm" variant="primary" onPress={confirm} />
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
};

interface TimeColumnProps { visible?: boolean; label: string; value: number; setValue: (n:number)=>void; range: number[] }
// Scrollable column listing hours or minutes for quick selection
const TimeColumn: React.FC<TimeColumnProps> = ({ visible, label, value, setValue, range }) => {
  const { colors, typography, spacing, radii } = useTheme();
  const ref = useRef<ScrollView | null>(null);
  const ITEM_HEIGHT = 44;

  useEffect(() => {
    if (visible && ref.current) {

      const index = range.indexOf(value);
      if (index >= 0) {
        const y = Math.max(0, index * ITEM_HEIGHT - 80);

        ref.current.scrollTo({ y, animated: true });
      }
    }
  }, [visible, value, range]);

  return (
    <View style={{ width: 110, alignItems: 'center' }}>
      <Text style={typography.cardDescription}>{label}</Text>
      <ScrollView ref={ref as React.RefObject<ScrollView>} style={{ width: '100%', maxHeight: 220 }} contentContainerStyle={{ alignItems: 'center', paddingVertical: spacing.xs }} showsVerticalScrollIndicator={false}>
        {range.map(n => {
          const selected = n === value;
          return (
            <ListItem
              key={n}
              title={<Text style={{ color: selected ? colors.mainContent : colors.cardBackground, fontWeight: selected ? '600' : '400', fontSize: 18 }}>{n.toString().padStart(2,'0')}</Text>}
              selected={selected}
              onPress={() => setValue(n)}
              variant="picker"
              style={{ height: ITEM_HEIGHT, paddingVertical: 0, justifyContent:'center' }}
            />
          );
        })}
      </ScrollView>
    </View>
  );
};

import { useMemo } from 'react';
// Create memoized stylesheet for the time picker
function useMemoizedStyles({ colors, spacing, radii }: any) {
  return useMemo(() => StyleSheet.create({
    backdrop: { flex:1, backgroundColor:'rgba(0,0,0,0.25)', justifyContent:'center', padding: spacing.xl },
    card: { borderRadius: radii.xl, padding: spacing.xl, gap: spacing.lg, borderWidth:1, borderColor: colors.borderLight, backgroundColor: colors.whiteTransparent95 },
    selectorsRow: { flexDirection:'row' as const, gap: spacing.xl, justifyContent:'center' as const },
    actionsRow: { flexDirection:'row' as const, gap: spacing.md, justifyContent:'flex-end' as const, alignItems:'center' as const },

  }), [colors, spacing, radii]);
}

export function formatTime(h:number, m:number) { return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}`; }
