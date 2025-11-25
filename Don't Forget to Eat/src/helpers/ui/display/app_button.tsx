import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { useTheme } from '../../../constants/CSS/theme_context';

export interface AppButtonProps {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

// Small, themed button used across the app (supports variants and sizes)
export const AppButton: React.FC<AppButtonProps> = ({ title, onPress, variant='primary', size='md', disabled=false, style, textStyle, leftIcon, rightIcon }) => {
  const { colors, spacing, radii, mode } = useTheme();

  const paddings = { sm: { py: spacing.xs, px: spacing.md }, md: { py: spacing.sm, px: spacing.lg }, lg: { py: spacing.md, px: spacing.xl } };
  const { py, px } = paddings[size];

  const primaryBg = colors.mainContent;
  const primaryText = colors.subContent;
  const secondaryBg = colors.btnSecondary;
  const secondaryText = colors.mainContent;
  const ghostText = colors.mainContent;
  const dangerBg = colors.btnDanger;
  const dangerText = colors.mainContent;

  let bg: string | 'transparent' = 'transparent';
  let tc: string = ghostText;
  let border: StyleProp<ViewStyle> | null = null;
  if (variant === 'primary') { bg = primaryBg; tc = primaryText; }
  else if (variant === 'secondary') { bg = secondaryBg; tc = secondaryText; border = { borderWidth:1, borderColor: colors.borderLight }; }
  else if (variant === 'ghost') { bg = 'transparent'; tc = ghostText; }
  else if (variant === 'danger') { bg = dangerBg; tc = dangerText; }

  const opacity = disabled ? 0.6 : 1;

  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      activeOpacity={0.75}
  style={[styles.base, { backgroundColor: bg, paddingVertical: py, paddingHorizontal: px, borderRadius: radii.md, opacity }, border, style]}
    >
      {leftIcon}
      <Text style={[styles.text, { color: tc }, textStyle]}>{title}</Text>
      {rightIcon}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: { flexDirection:'row', alignItems:'center', gap: 8 },
  text: { fontWeight:'600', fontSize: 16 },
});

export default AppButton;
