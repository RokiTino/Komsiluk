import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

export interface ParkingSpot {
  id: string;
  label: string;
  type: 'assigned' | 'occupied' | 'guest' | 'empty';
  occupiedBy?: string; // Apartment number
  isBlocked?: boolean;
}

export interface BlockedAlert {
  id: string;
  spotId: string;
  apartmentNumber: string;
  timestamp: Date;
  active: boolean;
}

interface ParkingContextType {
  // Location status
  isAtHome: boolean;
  setIsAtHome: (status: boolean) => void;

  // Parking spots
  parkingSpots: ParkingSpot[];
  myParkedSpots: string[]; // IDs of spots currently parked in
  markSpot: (spotId: string, parked: boolean) => void;

  // Unit tracking
  myAssignedSpots: string[]; // IDs of spots assigned to user
  totalVehicles: number;
  parkedCount: number;

  // Blocked alerts
  blockedAlert: BlockedAlert | null;
  triggerBlockedAlert: (spotId: string) => void;
  resolveBlockedAlert: () => void;

  // Guest parking
  requestGuestSpot: (date: Date, note?: string) => void;

  // Custom grid (will be populated from user images)
  updateParkingGrid: (spots: ParkingSpot[]) => void;
}

const ParkingContext = createContext<ParkingContextType | undefined>(undefined);

const STORAGE_KEYS = {
  LOCATION: '@komshiluk:location_status',
  PARKED_SPOTS: '@komshiluk:parked_spots',
  PARKING_GRID: '@komshiluk:parking_grid',
  BLOCKED_ALERT: '@komshiluk:blocked_alert',
};

// Default parking grid (will be replaced with custom layout)
const DEFAULT_PARKING_GRID: ParkingSpot[] = [
  // Row 1
  { id: 'A1', label: 'A1', type: 'occupied', occupiedBy: 'Apt 101' },
  { id: 'A2', label: 'A2', type: 'occupied', occupiedBy: 'Apt 102' },
  { id: 'A3', label: 'A3', type: 'empty' },
  { id: 'A4', label: 'A4', type: 'occupied', occupiedBy: 'Apt 103' },
  // Row 2
  { id: 'A5', label: 'A5', type: 'empty' },
  { id: 'A6', label: 'A6', type: 'occupied', occupiedBy: 'Apt 104' },
  { id: 'A7', label: 'A7', type: 'guest' },
  { id: 'A8', label: 'A8', type: 'occupied', occupiedBy: 'Apt 105' },
  // Row 3
  { id: 'A9', label: 'A9', type: 'empty' },
  { id: 'A10', label: 'A10', type: 'occupied', occupiedBy: 'Apt 106' },
  { id: 'A11', label: 'A11', type: 'empty' },
  { id: 'A12', label: 'A12', type: 'assigned' }, // User's spots
  // Row 4
  { id: 'A13', label: 'A13', type: 'assigned' }, // User's spots
  { id: 'A14', label: 'A14', type: 'guest' },
  { id: 'A15', label: 'A15', type: 'empty' },
];

export function ParkingProvider({ children }: { children: ReactNode }) {
  const [isAtHome, setIsAtHomeState] = useState(false);
  const [parkingSpots, setParkingSpots] = useState<ParkingSpot[]>(DEFAULT_PARKING_GRID);
  const [myParkedSpots, setMyParkedSpots] = useState<string[]>([]);
  const [blockedAlert, setBlockedAlert] = useState<BlockedAlert | null>(null);

  // User's assigned spots (example - will come from user profile)
  const myAssignedSpots = ['A12', 'A13'];
  const totalVehicles = 2;
  const parkedCount = myParkedSpots.length;

  useEffect(() => {
    loadParkingState();
  }, []);

  const loadParkingState = async () => {
    try {
      const [locationStatus, parkedSpots, savedGrid, savedAlert] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.LOCATION),
        AsyncStorage.getItem(STORAGE_KEYS.PARKED_SPOTS),
        AsyncStorage.getItem(STORAGE_KEYS.PARKING_GRID),
        AsyncStorage.getItem(STORAGE_KEYS.BLOCKED_ALERT),
      ]);

      if (locationStatus) setIsAtHomeState(JSON.parse(locationStatus));
      if (parkedSpots) setMyParkedSpots(JSON.parse(parkedSpots));
      if (savedGrid) setParkingSpots(JSON.parse(savedGrid));
      if (savedAlert) {
        const alert = JSON.parse(savedAlert);
        if (alert.active) {
          setBlockedAlert({ ...alert, timestamp: new Date(alert.timestamp) });
        }
      }
    } catch (error) {
      console.error('Error loading parking state:', error);
    }
  };

  const setIsAtHome = async (status: boolean) => {
    try {
      setIsAtHomeState(status);
      await AsyncStorage.setItem(STORAGE_KEYS.LOCATION, JSON.stringify(status));

      // Auto-release parking spots when leaving
      if (!status && myParkedSpots.length > 0) {
        setMyParkedSpots([]);
        await AsyncStorage.setItem(STORAGE_KEYS.PARKED_SPOTS, JSON.stringify([]));

        // Update parking grid
        const updatedSpots = parkingSpots.map((spot) =>
          myParkedSpots.includes(spot.id) ? { ...spot, type: 'assigned' as const } : spot
        );
        setParkingSpots(updatedSpots);
        await AsyncStorage.setItem(STORAGE_KEYS.PARKING_GRID, JSON.stringify(updatedSpots));
      }
    } catch (error) {
      console.error('Error setting location status:', error);
    }
  };

  const markSpot = async (spotId: string, parked: boolean) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      let updatedParkedSpots: string[];
      if (parked) {
        updatedParkedSpots = [...myParkedSpots, spotId];
      } else {
        updatedParkedSpots = myParkedSpots.filter((id) => id !== spotId);
      }

      setMyParkedSpots(updatedParkedSpots);
      await AsyncStorage.setItem(STORAGE_KEYS.PARKED_SPOTS, JSON.stringify(updatedParkedSpots));

      // Update grid visual
      const updatedSpots = parkingSpots.map((spot) =>
        spot.id === spotId
          ? { ...spot, type: parked ? ('occupied' as const) : ('assigned' as const) }
          : spot
      );
      setParkingSpots(updatedSpots);
      await AsyncStorage.setItem(STORAGE_KEYS.PARKING_GRID, JSON.stringify(updatedSpots));
    } catch (error) {
      console.error('Error marking spot:', error);
    }
  };

  const triggerBlockedAlert = async (spotId: string) => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

      const alert: BlockedAlert = {
        id: Date.now().toString(),
        spotId,
        apartmentNumber: 'Apt 204', // Will come from user profile
        timestamp: new Date(),
        active: true,
      };

      setBlockedAlert(alert);
      await AsyncStorage.setItem(STORAGE_KEYS.BLOCKED_ALERT, JSON.stringify(alert));

      // Update spot to show blocked status
      const updatedSpots = parkingSpots.map((spot) =>
        spot.id === spotId ? { ...spot, isBlocked: true } : spot
      );
      setParkingSpots(updatedSpots);
      await AsyncStorage.setItem(STORAGE_KEYS.PARKING_GRID, JSON.stringify(updatedSpots));
    } catch (error) {
      console.error('Error triggering blocked alert:', error);
    }
  };

  const resolveBlockedAlert = async () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      if (blockedAlert) {
        // Clear blocked status from spot
        const updatedSpots = parkingSpots.map((spot) =>
          spot.id === blockedAlert.spotId ? { ...spot, isBlocked: false } : spot
        );
        setParkingSpots(updatedSpots);
        await AsyncStorage.setItem(STORAGE_KEYS.PARKING_GRID, JSON.stringify(updatedSpots));
      }

      setBlockedAlert(null);
      await AsyncStorage.removeItem(STORAGE_KEYS.BLOCKED_ALERT);
    } catch (error) {
      console.error('Error resolving blocked alert:', error);
    }
  };

  const requestGuestSpot = async (date: Date, note?: string) => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // This would typically send a notification to neighbors
      // For now, just log it
      console.log('Guest spot requested for:', date, note);
    } catch (error) {
      console.error('Error requesting guest spot:', error);
    }
  };

  const updateParkingGrid = async (spots: ParkingSpot[]) => {
    try {
      setParkingSpots(spots);
      await AsyncStorage.setItem(STORAGE_KEYS.PARKING_GRID, JSON.stringify(spots));
    } catch (error) {
      console.error('Error updating parking grid:', error);
    }
  };

  return (
    <ParkingContext.Provider
      value={{
        isAtHome,
        setIsAtHome,
        parkingSpots,
        myParkedSpots,
        markSpot,
        myAssignedSpots,
        totalVehicles,
        parkedCount,
        blockedAlert,
        triggerBlockedAlert,
        resolveBlockedAlert,
        requestGuestSpot,
        updateParkingGrid,
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
}

export function useParking() {
  const context = useContext(ParkingContext);
  if (context === undefined) {
    throw new Error('useParking must be used within a ParkingProvider');
  }
  return context;
}
