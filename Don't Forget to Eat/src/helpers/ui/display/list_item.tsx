import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../../constants/CSS/theme_context';

export interface ListItemProps {
  title: string | React.ReactNode;
  subtitle?: string | React.ReactNode;
  onPress?: () => void;
  selected?: boolean;
  variant?: 'menu' | 'picker' | 'default';
  style?: ViewStyle;
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
  right?: React.ReactNode;
}

// Reusable list row with optional subtitle, right element, and selectable states
export const ListItem: React.FC<ListItemProps> = ({ title, subtitle, onPress, selected, variant='default', style, titleStyle, subtitleStyle, right }) => {
  const { colors, spacing, radii } = useTheme();
  const styles = React.useMemo(() => StyleSheet.create({
    base: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radii.md,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    textWrap: { flex: 1 },
    title: { fontSize: 16, fontWeight: '500', color: colors.mainContent },
    subtitle: { fontSize: 12, color: colors.descriptionText, marginTop: 2 },
  }), [colors, spacing, radii]);

  const bg = (() => {
    if (variant === 'picker') return selected ? colors.sectionBackground : 'transparent';
    if (variant === 'menu') return selected ? colors.sectionBackground : colors.sectionBackground;
    return selected ? colors.sectionBackground : colors.sectionBackground;
  })();

  const Wrapper: React.ComponentType<any> = onPress ? TouchableOpacity : View;
  return (
    <Wrapper
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.base, { backgroundColor: bg }, style]}
    >
      <View style={styles.textWrap}>
        {typeof title === 'string' ? <Text style={[styles.title, titleStyle]} numberOfLines={2}>{title}</Text> : title}
        {subtitle ? (typeof subtitle === 'string' ? <Text style={[styles.subtitle, subtitleStyle]} numberOfLines={3}>{subtitle}</Text> : subtitle) : null}
      </View>
      {right}
    </Wrapper>
  );
};

export default ListItem;
