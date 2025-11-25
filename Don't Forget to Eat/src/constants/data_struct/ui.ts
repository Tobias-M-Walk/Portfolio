import { ViewStyle } from 'react-native';


export interface MenuItem {
  label: string;
  onPress: () => void;
  description?: string;
}

export interface VerticalMenuProps {
  title: string;
  items: MenuItem[];
  containerStyle?: ViewStyle;
}
