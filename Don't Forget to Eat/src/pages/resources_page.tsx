import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../constants/CSS/theme_context';

export function ResourcesPage() {
  const { appStyles, typography, gradients } = useTheme();
  return (
    <SafeAreaView style={appStyles.screenContainer}>
      <ScrollView style={appStyles.scrollView}>
        <View style={appStyles.contentOuter}>
          <LinearGradient colors={gradients.content as [string, string]} style={appStyles.gradientPanel}>
            <View style={appStyles.panelInner}>
              <Text style={typography.pageTitle}>Resources</Text>
              <View style={appStyles.cardList}>
                <ResourceCard title="*Placeholder* Eating Disorder Support" description="Find help and support resources" />
                <ResourceCard title="*Placeholder* Nutrition Guides" description="Healthy eating guidelines and tips" />
                <ResourceCard title="*Placeholder* Mental Health Support" description="Mental health resources and counseling" />
              </View>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ResourceCard({ title, description }: { title: string; description: string }) {
  const { appStyles, typography } = useTheme();
  return (
    <View style={appStyles.card}>
      <Text style={typography.cardTitle}>{title}</Text>
      <Text style={typography.cardDescription}>{description}</Text>
    </View>
  );
}
