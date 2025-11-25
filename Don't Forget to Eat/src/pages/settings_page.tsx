import React, {useEffect, useState} from 'react';
import { View, Text, ScrollView, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../constants/CSS/theme_context';
import { SiteSettings } from "../constants/data_struct/data_interface";
import { loadSettings, saveSettings } from '../helpers/data_manager/update_settings';



const defaultSettings: SiteSettings = {
  theme: {
    lightMode: true,
  },
};

export function SettingsPage() {
  const theme = useTheme();
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);


  useEffect(() => {
      loadSettings(defaultSettings, setSettings);
    }, []);

  const toggleTheme = () => {
    const nextIsDark = !(theme.mode === "dark");
    const newSettings = { ...settings, theme: { lightMode: !nextIsDark } };
    saveSettings(newSettings, setSettings);
    theme.setMode(nextIsDark ? "dark" : "light");
  };

  return (
    <SafeAreaView style={theme.appStyles.screenContainer}>
      <ScrollView style={theme.appStyles.scrollView}>
        <View style={theme.appStyles.contentOuter}>
          <LinearGradient colors={theme.gradients.content as [string, string]} style={theme.appStyles.gradientPanel}>
            <View style={theme.appStyles.panelInner}>
              <Text style={theme.typography.pageTitle}>Settings</Text>
              <View style={theme.appStyles.cardList}>
                  <SettingsSection title="Notification Settings" description="Configure your notification preferences">
                  </SettingsSection>
                  <SettingsSection title="Timer Defaults" description="Set your default timer durations" />
                  <SettingsSection title="Theme" description="Customize app appearance">
                    <SettingRow label="Dark Mode">
                      <Switch value={theme.mode === 'dark'} onValueChange={toggleTheme} />
                    </SettingRow>
                  </SettingsSection>
                  <SettingsSection title="About" description="App version and information" />
              </View>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingsSection({ title, description, children }: React.PropsWithChildren<{ title: string; description?: string }>) {
  const { appStyles, typography } = useTheme();
  return (
    <View style={appStyles.section}>
      <Text style={typography.cardTitle}>{title}</Text>
      {description ? <Text style={typography.cardDescription}>{description}</Text> : null}
      {children}
    </View>
  );
}

function SettingRow({ label, children }: React.PropsWithChildren<{ label: string }>) {
  const { appStyles, typography } = useTheme();
  return (
    <View style={appStyles.actionsRow}>
      <Text style={typography.cardDescription}>{label}</Text>
      {children}
    </View>
  );
}


