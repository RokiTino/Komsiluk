import { Stack } from "expo-router";
import { UserProvider } from "@/context/UserContext";
import { LanguageProvider } from "@/context/LanguageContext";

export default function RootLayout() {
  return (
    <LanguageProvider>
      <UserProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="setup-profile" options={{ presentation: 'modal' }} />
          <Stack.Screen name="report-issue" options={{ presentation: 'modal', title: 'Report Issue' }} />
          <Stack.Screen name="create-post" options={{ presentation: 'modal', title: 'Create Post' }} />
        </Stack>
      </UserProvider>
    </LanguageProvider>
  );
}
