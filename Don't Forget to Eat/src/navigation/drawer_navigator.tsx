import { createDrawerNavigator } from '@react-navigation/drawer';
import { DrawerScreens } from '../helpers/ui/navigation/drawer_screens';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../constants/CSS/theme_context';
import { View } from 'react-native-reanimated/lib/typescript/Animated';

const Drawer = createDrawerNavigator();

export function DrawerNavigator() {
  const {gradients, typography} = useTheme();
  return (
    <Drawer.Navigator>
      <View>
        <LinearGradient colors={gradients.background as [string, string]} style={typography.gradientBackground} start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}>
          <DrawerScreens Drawer={Drawer} />
        </LinearGradient>
      </View>
    </Drawer.Navigator>
  );
}
