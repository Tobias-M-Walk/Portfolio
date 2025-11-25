
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../constants/CSS/theme_context';

interface CardDisplayProps {
  title: string;
  description?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  children?: React.ReactNode;
}

// Card-style container for content with optional press handling
export function CardDisplay({ title, description, onPress, right, children }: CardDisplayProps) {
  const { appStyles, typography, spacing, colors } = useTheme();
  const Wrapper: React.ComponentType<any> = onPress ? TouchableOpacity : View;
  return (
    <Wrapper
      style={[appStyles.card, { paddingBottom: children ? spacing.lg : undefined }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <Text style={typography.cardTitle}>{title}</Text>
          {description && (
            <Text style={[typography.cardDescription, { marginTop: spacing.xs }]}>{description}</Text>
          )}
        </View>
        {right && <View style={{ alignSelf: 'flex-start' }}>{right}</View>}
      </View>
      {children}
    </Wrapper>
  );
}
// Compact card used for navigation links
export function NavCardDisplay({ title, onPress }: CardDisplayProps) {
  const { appStyles, typography, spacing, colors } = useTheme();
  const Wrapper: React.ComponentType<any> = onPress ? TouchableOpacity : View;
  return (
    <Wrapper
      style={[appStyles.navCard]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={typography.navCardTitle}>{title}</Text>
    </Wrapper>
  );
}
