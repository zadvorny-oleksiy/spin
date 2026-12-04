import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

export default function Player() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Spin</Text>
      <Text style={styles.hint}>a record player</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.night,
  },
  title: { fontFamily: Fonts.black, fontSize: 64, color: Colors.text },
  hint: { fontFamily: Fonts.italic, fontSize: 20, color: Colors.dim },
});
