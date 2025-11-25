import React, { useState } from 'react';
import { View, Text, TextInput } from 'react-native';
import { useTheme } from '../../../constants/CSS/theme_context';
import AppButton from '../display/app_button';

interface EditableNumberFieldProps { 
  label: string; 
  value: number; 
  onSave: (v: number) => void; 
  onCancel?: () => void;
  min?: number; 
  max?: number 
}
export function EditableNumberField({ label, value, onSave, onCancel, min = 0, max = 10000 }: EditableNumberFieldProps) {
  const { appStyles, typography, gradients, colors, spacing, radii } = useTheme();
  
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(String(value));
  const [error, setError] = useState<string | null>(null);
  const save = () => {
    let num = parseInt(text, 10);
    if (isNaN(num)) { setError('Enter a number'); return; }
    if (num < min) { setError(`Min ${min}`); return; }
    if (num > max) { setError(`Max ${max}`); return; }
    setError(null);
    setIsEditing(false);
    onSave(num);
  };
  const cancel = () => {
    setText(String(value));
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
          <AppButton title={isEditing? 'Save':'Edit'} size="sm" variant={isEditing? 'primary':'primary'} onPress={() => (isEditing? save(): setIsEditing(true))} />
        </View>
      </View>
      <TextInput
        value={text}
        onChangeText={t => { setText(t.replace(/[^0-9]/g,'')); if (error) setError(null); }}
        editable={isEditing}
        keyboardType='numeric'
        placeholder={label}
        placeholderTextColor={colors.descriptionText}
        style={[appStyles.pillInput, !isEditing && appStyles.inputDisabled]}
      />
      {error && <Text style={{ color:'red', fontSize:12 }}>{error}</Text>}
    </View>
  );
}
