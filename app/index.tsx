import { Redirect } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useUser } from '@/context/UserContext';
import { Colors } from '@/constants/theme';

export default function Index() {
  const { userProfile, isLoading } = useUser();

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.communityGreen} />
      </View>
    );
  }

  // Redirect to setup if no profile exists
  if (!userProfile) {
    return <Redirect href="/setup-profile" />;
  }

  // Redirect to main app
  return <Redirect href="/(tabs)/home" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
});
