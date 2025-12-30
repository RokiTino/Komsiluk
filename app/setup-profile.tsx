import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useUser } from '@/context/UserContext';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

export default function SetupProfile() {
  const [apartmentNumber, setApartmentNumber] = useState('');
  const [vehicleCount, setVehicleCount] = useState('');
  const { updateUserProfile } = useUser();
  const router = useRouter();

  const handleComplete = async () => {
    if (!apartmentNumber.trim()) {
      Alert.alert('Missing Information', 'Please enter your apartment/house number.');
      return;
    }

    const vehicles = parseInt(vehicleCount) || 0;

    try {
      await updateUserProfile({
        apartmentNumber: apartmentNumber.trim(),
        vehicleCount: vehicles,
        neighborhood: 'Willow Creek Apts',
      });
      router.replace('/(tabs)/home');
    } catch {
      Alert.alert('Error', 'Failed to save your profile. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>
            Neighborhood<Text style={styles.logoHighlight}>hub</Text>
          </Text>
          <Text style={styles.subtitle}>Welcome to your community</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Apartment/House Number</Text>
            <TextInput
              style={styles.input}
              value={apartmentNumber}
              onChangeText={setApartmentNumber}
              placeholder="e.g., Apt 204"
              placeholderTextColor={Colors.gray400}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Number of Vehicles</Text>
            <TextInput
              style={styles.input}
              value={vehicleCount}
              onChangeText={setVehicleCount}
              placeholder="e.g., 2"
              keyboardType="number-pad"
              placeholderTextColor={Colors.gray400}
            />
            <Text style={styles.helperText}>
              This helps us manage parking and carpool matching
            </Text>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleComplete}>
            <Text style={styles.buttonText}>Complete Setup</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
    justifyContent: 'center',
  },
  header: {
    marginBottom: Spacing['2xl'],
    alignItems: 'center',
  },
  logo: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: 'bold',
    color: Colors.text,
  },
  logoHighlight: {
    color: Colors.communityGreen,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  form: {
    gap: Spacing.lg,
  },
  inputGroup: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.text,
  },
  input: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: Typography.fontSize.base,
    color: Colors.text,
  },
  helperText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  button: {
    backgroundColor: Colors.communityGreen,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  buttonText: {
    color: Colors.white,
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
  },
});
