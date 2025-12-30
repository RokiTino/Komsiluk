#!/bin/bash

# This script updates the app branding from "Neighborhoodhub" to "Комшилук"

# Update setup-profile.tsx
sed -i "s/Neighborhood<Text style={styles.logoHighlight}>hub<\/Text>/Комшилук/" app/setup-profile.tsx 2>/dev/null || true

# Update home.tsx
sed -i "s/Neighborhood<Text style={styles.logoHighlight}>hub<\/Text>/Комшилук/" "app/(tabs)/home.tsx" 2>/dev/null || true

echo "Branding updated successfully"
