import AsyncStorage from "@react-native-async-storage/async-storage";
import { SiteSettings } from "../../constants/data_struct/data_interface";

export const loadSettings = async (defaultSettings: SiteSettings, setSettings : React.Dispatch<React.SetStateAction<SiteSettings>>) => {
  try {
    const savedSettings = await AsyncStorage.getItem("userSettings");
    if (!savedSettings) return;
    const parsed = JSON.parse(savedSettings);
    const merged: SiteSettings = {
      ...defaultSettings,
      ...parsed,
      theme: {
        ...defaultSettings.theme,
        ...(parsed?.theme || {}),
      },
    };
    setSettings(merged);
  } catch (error) {
    console.error("Error loading settings:", error);
    setSettings(defaultSettings);
  }
};

export const saveSettings = async (newSettings: SiteSettings, setSettings : React.Dispatch<React.SetStateAction<SiteSettings>>) => {
    try {
        await AsyncStorage.setItem("userSettings", JSON.stringify(newSettings));
        setSettings(newSettings);
    } catch (error) {
        console.error("Error saving settings:", error);
    }
};

