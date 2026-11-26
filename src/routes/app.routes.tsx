import { createNativeStackNavigator } from '@react-navigation/native-stack';

import CharacterPicker from '@screens/CharacterPicker';
import Legend from '@screens/Legend';
import Chat from '@screens/Chat';

import type { RootStackParamList } from '.';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppRoutes() {
  return (
    <Stack.Navigator initialRouteName="CharacterPicker" screenOptions={{ headerShown: false }}>
      {/* Escolha do personagem */}
      <Stack.Screen name="CharacterPicker" component={CharacterPicker} />
      {/* Lenda */}
      <Stack.Screen
        name="Legend"
        component={Legend}
        options={{
          animation: 'slide_from_bottom',
          animationDuration: 550,
          gestureEnabled: true,
          gestureDirection: 'vertical',
          fullScreenGestureEnabled: true,
        }}
      />

      <Stack.Screen name="Chat" component={Chat} options={{ animation: 'none' }} />
    </Stack.Navigator>
  );
}
