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
import { useLanguage } from '@/context/LanguageContext';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

export default function SetupProfile() {
  const [apartmentNumber, setApartmentNumber] = useState('');
  const [vehicleCount, setVehicleCount] = useState('');
  const { updateUserProfile } = useUser();
  const { t } = useLanguage();
  const router = useRouter();

  const handleComplete = async () => {
    if (!apartmentNumber.trim()) {
      Alert.alert(t.setup.missingInfo, t.setup.enterApartment);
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
      Alert.alert(t.common.error, t.setup.failedToSave);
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
            {t.appName}
          </Text>
          <Text style={styles.subtitle}>{t.setup.welcome}</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t.setup.apartmentNumber}</Text>
            <TextInput
              style={styles.input}
              value={apartmentNumber}
              onChangeText={setApartmentNumber}
              placeholder={t.setup.apartmentPlaceholder}
              placeholderTextColor={Colors.gray400}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t.setup.vehicleCount}</Text>
            <TextInput
              style={styles.input}
              value={vehicleCount}
              onChangeText={setVehicleCount}
              placeholder={t.setup.vehiclePlaceholder}
              keyboardType="number-pad"
              placeholderTextColor={Colors.gray400}
            />
            <Text style={styles.helperText}>
              {t.setup.vehicleHelper}
            </Text>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleComplete}>
            <Text style={styles.buttonText}>{t.setup.completeSetup}</Text>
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
