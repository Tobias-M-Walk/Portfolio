import React, {useState} from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../../constants/CSS/theme_context';
import AppButton from '../display/app_button';

interface SelectFieldProps {
  label: string;
  title?: string; 
  options?: string[];
  onSave: (v: string) => void;
  onCancel?: () => void;
}

export const SelectField: React.FC<SelectFieldProps> = ({
    label,
    title,
    options,
    onSave,
    onCancel,
}) => {
  const { spacing, appStyles, typography } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [selected, setSelected] = useState(title || '');

 
  let opts = options;
  if (!opts) {
    if (label.toLowerCase().includes('gender')) {
      opts = ['male', 'female', 'other'];
    } else if (label.toLowerCase().includes('objective')) {
      opts = ['maintain', 'lose', 'gain'];
    } else {
      opts = [];
    }
  }
    const handleSave = () => {
    setIsEditing(false);
    if (selected) onSave(selected);
  };

  const handleCancel = () => {
    setSelected(title || '');
    setIsEditing(false);
    if (onCancel) onCancel();
  };

  return (
    <View style={[appStyles.card]}>
      <View style={appStyles.headerRow}>
        <Text style={appStyles.label}>{title || 'Not set'}</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          {isEditing && (
            <AppButton title="Cancel" size="sm" variant="secondary" onPress={handleCancel} />
          )}
          <AppButton
            title={isEditing ? 'Save' : 'Edit'}
            size="sm"
            variant="primary"
            onPress={() => (isEditing ? handleSave() : setIsEditing(true))}
          />
        </View>
      </View>
      {!isEditing ? (
        <Text style={[appStyles.pillInput, !isEditing && appStyles.inputDisabled]}>
          {title || <Text style={[appStyles.pillInput, !isEditing && appStyles.inputDisabled]}>Not set</Text>}
        </Text>
      ) : (
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.sm }}>
          {opts.map((opt) => (
            <AppButton
              //key={opt}
              title={opt.charAt(0).toUpperCase() + opt.slice(1)}
              size="sm"
              variant={selected?.toLowerCase() === opt.toLowerCase() ? 'primary' : 'secondary'}
              onPress={() => setSelected(opt)}
            />
          ))}
        </View>
      )}
    </View>
  );
};

export default SelectField;
