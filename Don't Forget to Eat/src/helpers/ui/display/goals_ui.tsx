import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../constants/CSS/theme_context';
import AppButton from './app_button';
import { TimePickerModal } from './time_picker_modal';

interface GoalNumberFieldProps { label: string; value: number; onSave: (v: number) => void }
// Small editable numeric field used to edit goal numbers
export function GoalNumberField({ label, value, onSave }: GoalNumberFieldProps): React.ReactElement {
  const { appStyles, typography, gradients, colors, spacing, radii } = useTheme();


  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(String(value));

  useEffect(() => { if (!isEditing) setText(String(value)); }, [value, isEditing]);

  const handleSave = () => {
    setIsEditing(false);
    let num = parseInt(text, 10) || 0;
    if (num < 0) num = 0;
    onSave(num);
  };
  const handleCancel = () => {
    setText(String(value));
    setIsEditing(false);
  };

  return (
    <View style={appStyles.wrapper}>
      <View style={appStyles.headerRow}>
        <Text style={appStyles.label}>{label}</Text>
        {!isEditing && (
          <AppButton title="Edit" size="sm" variant="primary" onPress={() => setIsEditing(true)} />
        )}
        {isEditing && (
          <View style={appStyles.actionsRow}>
            <AppButton title="Save" size="sm" variant="primary" onPress={handleSave} />
            <AppButton title="Cancel" size="sm" variant="ghost" onPress={handleCancel} />
          </View>
        )}
      </View>
      <TextInput
        value={text}
        onChangeText={setText}
        editable={isEditing}
        keyboardType="numeric"
        placeholder="0"
        placeholderTextColor={colors.descriptionText}
        style={[appStyles.pillInput, !isEditing && appStyles.inputDisabled]}
      />
    </View>
  );
}

interface MealTimeFieldProps { label: string; value: string; onSave: (v: string) => void }
// Editable time field with a time picker for meal scheduling
export function MealTimeField({ label, value, onSave }: MealTimeFieldProps): React.ReactElement {
  const { appStyles, typography, gradients, colors, spacing, radii } = useTheme();
  const [isEditing, setIsEditing] = useState(false);

  const nowHHMM = React.useMemo(() => {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }, []);
  const [time, setTime] = useState(value && value.length ? value : nowHHMM);
  const [showPicker, setShowPicker] = useState(false);
  useEffect(() => { if (!isEditing) setTime(value || nowHHMM); }, [value, isEditing, nowHHMM]);

  const handleSave = () => {
    setIsEditing(false);
    onSave(time);
  };
  const handleCancel = () => {
    setTime(value);
    setIsEditing(false);
  };

  return (
    <View style={appStyles.wrapper}>
      <View style={appStyles.headerRow}>
        <Text style={appStyles.label}>{label}</Text>
        {!isEditing && (
          <AppButton title="Edit" size="sm" variant="primary" onPress={() => setIsEditing(true)} />
        )}
        {isEditing && (
          <View style={appStyles.actionsRow}>
            <AppButton title="Save" size="sm" variant="primary" onPress={handleSave} />
            <AppButton title="Cancel" size="sm" variant="ghost" onPress={handleCancel} />
          </View>
        )}
      </View>
      <TouchableOpacity
        disabled={!isEditing}
        onPress={() => setShowPicker(true)}
        style={[appStyles.pillInput, !isEditing && appStyles.inputDisabled, { justifyContent:'center' }]}
      >
        <Text style={{ color: colors.mainContent }}>{time}</Text>
      </TouchableOpacity>
      <TimePickerModal
        visible={showPicker}
        initial={time}
        onCancel={() => setShowPicker(false)}
        onConfirm={(t: string) => { setTime(t); setShowPicker(false); }}
        title={`Select ${label} Time`}
      />
    </View>
  );
}
