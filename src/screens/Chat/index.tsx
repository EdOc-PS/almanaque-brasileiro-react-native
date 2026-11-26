import { RouteProp, useRoute } from '@react-navigation/native';
import { View } from 'react-native';

import { getCharacter } from '@/database';
import type { RootStackParamList } from '@/routes';
import { useAppNavigation } from '@/utils/navigation';
import { BottomNav } from '@layout/BottomNav';
import { BarnabeChat } from '@layout/BarnabeChat';
import { styles } from './style';

export default function Chat() {
  const route = useRoute<RouteProp<RootStackParamList, 'Chat'>>();
  const navigation = useAppNavigation();
  const character = getCharacter(route.params.characterId);

  const back = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };

  return (
    <View style={styles.screen}>
      <BarnabeChat
        onClose={back}
        characterId={character.id}
        characterName={character.name}
        color={character.theme.main}
      />
      <BottomNav color={character.theme.main} active="chat" onTop={back} onChat={() => {}} />
    </View>
  );
}
