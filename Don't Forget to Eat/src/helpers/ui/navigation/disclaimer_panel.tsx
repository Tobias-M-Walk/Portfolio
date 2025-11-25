import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../../constants/CSS/theme_context';

export const DisclaimerPanel: React.FC = () => {
  const { appStyles, typography, colors, spacing, radii } = useTheme();
  return (
    <View style={[appStyles.card, { borderStyle:'dashed' }]}>      
      <Text style={[typography.cardTitle, { marginBottom: spacing.sm }]}>Disclaimer</Text>
      <Text style={typography.paragraph}>
        Suggested intake amounts are generalized estimates based on publicly available health data.
        They may not account for medical conditions or individual variability. Consult a qualified professional for
        personalized guidance. Data is stored locally on your device.
      </Text>
    </View>
  );
};
