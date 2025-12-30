import { Stack } from "expo-router";
import { UserProvider } from "@/context/UserContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { ParkingProvider } from "@/context/ParkingContext";

export default function RootLayout() {
  return (
    <LanguageProvider>
      <ParkingProvider>
        <UserProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="setup-profile" options={{ presentation: 'modal' }} />
            <Stack.Screen name="report-issue" options={{ presentation: 'modal', title: 'Report Issue' }} />
          </Stack>
        </UserProvider>
      </ParkingProvider>
    </LanguageProvider>
  );
}
