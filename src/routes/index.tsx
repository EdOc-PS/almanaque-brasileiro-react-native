import { NavigationContainer } from '@react-navigation/native';

import AppRoutes from './app.routes';

export type RootStackParamList = {
  CharacterPicker: undefined;
  Legend: { characterId: string };
  Chat: { characterId: string };
};

export default function MainRoutes() {
  return (
    <NavigationContainer>
      <AppRoutes />
    </NavigationContainer>
  );
}
