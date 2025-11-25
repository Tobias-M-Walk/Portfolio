import React, { useState } from 'react';
import { View, Text, TextInput } from 'react-native';
import { useTheme } from '../../../constants/CSS/theme_context';
import AppButton from '../display/app_button';

interface EditableTextFieldProps { 
  label: string; 
  value: string; 
  onSave: (v: string) => void; 
  onCancel?: () => void;
  maxLength?: number; 
  pattern?: RegExp 
}
export function EditableTextField({ label, value, onSave, onCancel, maxLength = 40, pattern = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/ }: EditableTextFieldProps) {
  const { appStyles, typography, gradients, colors, spacing, radii } = useTheme();

  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const onChange = (t: string) => {
    if (t.length <= maxLength) setText(t);
  };
  const save = () => {
    const trimmed = text.trim();
    if (!trimmed) { setError('Required'); return; }
    if (!pattern.test(trimmed)) { setError('Invalid characters'); return; }
    setError(null);
    setIsEditing(false);
    onSave(trimmed);
  };
  const cancel = () => {
    setText(value); 
    setError(null);
    setIsEditing(false);
    onCancel && onCancel();
  };
  return (
  <View style={[appStyles.card]}>
      <View style={appStyles.headerRow}>
        <Text style={appStyles.label}>{label}</Text>
        <View style={{ flexDirection:'row', gap: spacing.sm }}>
          {isEditing && (
            <AppButton title="Cancel" size="sm" variant="secondary" onPress={cancel} />
          )}
          <AppButton title={isEditing? 'Save':'Edit'} size="sm" variant={isEditing? 'primary':'primary'} onPress={() => (isEditing? save(): (setIsEditing(true), setError(null)))} />
        </View>
      </View>
      <TextInput
        value={text}
        onChangeText={onChange}
        editable={isEditing}
        placeholder={label}
        placeholderTextColor={colors.descriptionText}
        style={[appStyles.pillInput, !isEditing && appStyles.inputDisabled]}
      />
      <View style={appStyles.headerRow}>
        {error ? <Text style={{ color:'red', fontSize:12 }}>{error}</Text> : <Text style={{ color:'red', fontSize:12 }}> </Text>}
        <Text style={typography.cardDescription}>{text.length}/{maxLength}</Text>
      </View>
    </View>
  );
}