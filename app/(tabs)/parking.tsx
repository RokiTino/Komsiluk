import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useUser } from '@/context/UserContext';
import { useLanguage, translate } from '@/context/LanguageContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/constants/theme';
import { ParkingSpot } from '@/types';

export default function ParkingScreen() {
  const { userProfile } = useUser();
  const { t } = useLanguage();

  // Generate parking grid (4x4 grid for demo)
  const parkingSpots: ParkingSpot[] = [
    // Top row
    { id: 'A1', type: 'occupied', label: '', occupied: true },
    { id: 'A2', type: 'occupied', label: '', occupied: true },
    { id: 'A3', type: 'occupied', label: '', occupied: true },
    { id: 'A4', type: 'occupied', label: '', occupied: true },
    // Second row
    { id: 'A5', type: 'occupied', label: '', occupied: true },
    { id: 'A6', type: 'occupied', label: '', occupied: true },
    { id: 'A7', type: 'guest', label: 'Guest', occupied: false },
    { id: 'A8', type: 'occupied', label: '', occupied: true },
    // Third row
    { id: 'A9', type: 'occupied', label: '', occupied: true },
    { id: 'A10', type: 'occupied', label: '', occupied: true },
    { id: 'A11', type: 'occupied', label: '', occupied: true },
    { id: 'A12', type: 'assigned', label: 'A12', occupied: false },
    // Fourth row
    { id: 'A13', type: 'assigned', label: 'A13', occupied: false },
    { id: 'A14', type: 'guest', label: 'A14', occupied: false },
    { id: 'A15', type: 'occupied', label: 'A15', occupied: true },
  ];

  const assignedSpots = parkingSpots.filter((s) => s.type === 'assigned');
  const occupiedCount = parkingSpots.filter((s) => s.occupied).length;
  const totalSpots = parkingSpots.length;
  const occupancyPercentage = Math.round((occupiedCount / totalSpots) * 100);

  const handleRequestGuestPass = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      t.parking.request24hPass,
      t.parking.guestPassHelper,
      [{ text: t.common.ok }]
    );
  };

  const getSpotColor = (spot: ParkingSpot) => {
    if (spot.type === 'assigned') return Colors.communityGreen;
    if (spot.type === 'guest') return Colors.warmAmber;
    return Colors.gray300;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t.parking.title}</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* My Unit Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>{t.parking.myUnit}:</Text>
          <Text style={styles.infoValue}>
            {userProfile?.apartmentNumber || 'Apt 204'} ({translate(t.parking.carsRegistered, { count: String(userProfile?.vehicleCount || 2) })})
          </Text>
        </View>

        {/* Lot Status */}
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>{t.parking.lotStatus}:</Text>
          <View style={styles.statusBar}>
            <View
              style={[
                styles.statusFill,
                {
                  width: `${occupancyPercentage}%`,
                  backgroundColor: Colors.communityGreen,
                },
              ]}
            />
          </View>
          <Text style={styles.statusText}>{translate(t.parking.full, { percent: String(occupancyPercentage) })}</Text>
        </View>

        {/* Parking Grid */}
        <View style={styles.gridContainer}>
          <View style={styles.grid}>
            {parkingSpots.map((spot) => (
              <View
                key={spot.id}
                style={[
                  styles.spot,
                  { backgroundColor: getSpotColor(spot) },
                  spot.type === 'assigned' && styles.assignedSpot,
                ]}
              >
                {spot.type === 'assigned' && (
                  <Text style={styles.spotLabel}>{spot.label}</Text>
                )}
                {spot.type === 'guest' && (
                  <Text style={styles.guestLabel}>{t.parking.guest}</Text>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Legend */}
        <View style={styles.legendCard}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.communityGreen }]} />
            <Text style={styles.legendText}>{t.parking.yourAssigned}:</Text>
            <Text style={styles.legendValue}>
              {assignedSpots.map((s) => s.label).join(', ')}
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.gray300 }]} />
            <Text style={styles.legendText}>{t.parking.occupied}</Text>
            <Text style={styles.legendValue}>{t.parking.neighbor}</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.warmAmber }]} />
            <Text style={styles.legendText}>{t.parking.guest}</Text>
            <Text style={styles.legendValue}>{t.parking.guestSpot}</Text>
          </View>
        </View>

        {/* Guest Parking Section */}
        <View style={styles.guestSection}>
          <Text style={styles.sectionTitle}>{t.parking.guestParking}</Text>
          <TouchableOpacity style={styles.guestButton} onPress={handleRequestGuestPass}>
            <Ionicons name="time-outline" size={20} color={Colors.white} />
            <Text style={styles.guestButtonText}>{t.parking.request24hPass}</Text>
          </TouchableOpacity>
          <Text style={styles.helperText}>
            {t.parking.guestPassHelper}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
  },
  content: {
    flex: 1,
    padding: Spacing.md,
  },
  infoCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  infoLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  infoValue: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text,
    marginTop: Spacing.xs,
  },
  statusCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  statusLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  statusBar: {
    height: 8,
    backgroundColor: Colors.gray200,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  statusFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  statusText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.communityGreen,
    marginTop: Spacing.sm,
  },
  gridContainer: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  spot: {
    width: '22%',
    aspectRatio: 1,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  assignedSpot: {
    borderWidth: 2,
    borderColor: Colors.communityGreenDark,
  },
  spotLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: 'bold',
    color: Colors.white,
  },
  guestLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '600',
    color: Colors.white,
  },
  legendCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
    ...Shadows.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  legendDot: {
    width: 16,
    height: 16,
    borderRadius: BorderRadius.full,
  },
  legendText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text,
    flex: 1,
  },
  legendValue: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  guestSection: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    ...Shadows.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  guestButton: {
    backgroundColor: Colors.communityGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  guestButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.white,
  },
  helperText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
