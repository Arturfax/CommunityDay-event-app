import React, { useState } from "react";
import { Linking, ScrollView, StyleSheet, View } from "react-native";
import {
  Avatar,
  Button,
  Card,
  Chip,
  Divider,
  HelperText,
  Switch,
  Text,
  useTheme,
} from "react-native-paper";
import { useRouter } from "expo-router";
import { logout, updateProfile } from "../../src/services/authService";
import { useAuthStore } from "../../src/stores/authStore";
import { getFlagEmoji, getInitials } from "../../src/utils/helpers";

export default function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isDevSession = useAuthStore((state) => state.isDevSession);
  const setUser = useAuthStore((state) => state.setUser);
  const setDevUser = useAuthStore((state) => state.setDevUser);
  const clearUser = useAuthStore((state) => state.clearUser);
  const [loggingOut, setLoggingOut] = useState(false);
  const [savingConnectionsPreference, setSavingConnectionsPreference] =
    useState(false);
  const [profileError, setProfileError] = useState("");

  async function handleToggleConnections(value: boolean): Promise<void> {
    if (!user) {
      return;
    }

    setProfileError("");

    const nextUser = {
      ...user,
      acceptingConnections: value,
      updatedAt: new Date(),
    };

    if (isDevSession) {
      setDevUser(nextUser);
      return;
    }

    setSavingConnectionsPreference(true);

    try {
      await updateProfile(user.uid, { acceptingConnections: value });
      setUser(nextUser);
    } catch {
      setProfileError("Updating your connection preference failed.");
    } finally {
      setSavingConnectionsPreference(false);
    }
  }

  async function handleLogout(): Promise<void> {
    setLoggingOut(true);
    setProfileError("");

    try {
      if (isDevSession) {
        clearUser();
        return;
      }

      await logout();
    } catch {
      setProfileError("Log out failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  async function handleOpenLinkedIn(): Promise<void> {
    if (!user?.linkedinUrl) {
      return;
    }

    setProfileError("");

    try {
      await Linking.openURL(user.linkedinUrl);
    } catch {
      setProfileError("Opening LinkedIn failed.");
    }
  }

  if (!user) {
    return null;
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={[styles.header, { backgroundColor: theme.colors.primary }]}>
        {user.profileImageUrl ? (
          <Avatar.Image size={88} source={{ uri: user.profileImageUrl }} />
        ) : (
          <Avatar.Text
            size={88}
            label={getInitials(user.firstName, user.lastName)}
            style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
            labelStyle={{ color: "#fff", fontSize: 28 }}
          />
        )}
        <Text variant="headlineSmall" style={styles.headerText}>
          {user.firstName} {user.lastName}
        </Text>
        <Text
          variant="bodyMedium"
          style={[styles.headerText, styles.mutedHeaderText]}
        >
          {getFlagEmoji(user.countryCode)} {user.countryName}
        </Text>
        <Text
          variant="bodyMedium"
          style={[styles.headerText, styles.mutedHeaderText]}
        >
          {user.position} | {user.company}
        </Text>
      </View>

      <View style={styles.content}>
        {profileError ? (
          <HelperText type="error">{profileError}</HelperText>
        ) : null}

        <Card mode="outlined" style={styles.card}>
          <Card.Content>
            <Text variant="titleSmall" style={styles.cardTitle}>
              Contact
            </Text>
            <Text variant="bodyMedium">{user.email}</Text>
            {user.linkedinUrl ? (
              <Button
                mode="text"
                icon="linkedin"
                onPress={handleOpenLinkedIn}
                contentStyle={styles.leftAlignedButtonContent}
              >
                Open LinkedIn profile
              </Button>
            ) : (
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                No LinkedIn profile added yet.
              </Text>
            )}
          </Card.Content>
        </Card>

        <Card mode="outlined" style={styles.card}>
          <Card.Content>
            <Text variant="titleSmall" style={styles.cardTitle}>
              Interests
            </Text>
            <View style={styles.chips}>
              {user.interests.length > 0 ? (
                user.interests.map((interest) => (
                  <Chip key={interest} compact>
                    {interest}
                  </Chip>
                ))
              ) : (
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.onSurfaceVariant }}
                >
                  No interests selected yet.
                </Text>
              )}
            </View>
          </Card.Content>
        </Card>

        <Card mode="outlined" style={styles.card}>
          <Card.Content>
            <Text variant="titleSmall" style={styles.cardTitle}>
              Food preferences
            </Text>
            <View style={styles.chips}>
              {user.foodPreferences.length > 0 ? (
                user.foodPreferences.map((preference) => (
                  <Chip key={preference} compact>
                    {preference}
                  </Chip>
                ))
              ) : (
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.onSurfaceVariant }}
                >
                  No special food preferences.
                </Text>
              )}
            </View>

            {user.allergies.length > 0 ? (
              <>
                <Text variant="labelMedium" style={styles.subheading}>
                  Allergies
                </Text>
                <View style={styles.chips}>
                  {user.allergies.map((allergy) => (
                    <Chip key={allergy} compact>
                      {allergy}
                    </Chip>
                  ))}
                </View>
              </>
            ) : null}

            {user.foodNotes ? (
              <>
                <Text variant="labelMedium" style={styles.subheading}>
                  Private note
                </Text>
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.onSurfaceVariant }}
                >
                  {user.foodNotes}
                </Text>
              </>
            ) : null}
          </Card.Content>
        </Card>

        <Card mode="outlined" style={styles.card}>
          <Card.Content>
            <Text variant="titleSmall" style={styles.cardTitle}>
              Settings
            </Text>
            <View style={styles.settingRow}>
              <View style={styles.settingText}>
                <Text variant="bodyMedium">Accept connection requests</Text>
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.onSurfaceVariant }}
                >
                  Other attendees can send you networking requests.
                </Text>
              </View>
              <Switch
                value={user.acceptingConnections}
                disabled={savingConnectionsPreference}
                onValueChange={handleToggleConnections}
              />
            </View>
          </Card.Content>
        </Card>

        <Card mode="outlined" style={styles.card}>
          <Card.Content style={styles.roleRow}>
            <Text variant="bodyMedium">Role</Text>
            <Chip compact icon="shield-account">
              {user.role === "admin"
                ? "Admin"
                : user.role === "speaker"
                  ? "Speaker"
                  : "Attendee"}
            </Chip>
            {user.role === "admin" ? (
              <Button
                mode="text"
                compact
                onPress={() => router.push("/(admin)")}
                icon="cog"
              >
                Admin panel
              </Button>
            ) : null}
          </Card.Content>
        </Card>

        <Divider style={styles.divider} />

        <Button
          mode="contained"
          onPress={() => router.push("/edit-profile")}
          icon="pencil"
        >
          Edit profile
        </Button>

        <Button
          mode="outlined"
          onPress={handleLogout}
          loading={loggingOut}
          disabled={loggingOut}
          icon="logout"
          textColor={theme.colors.error}
          style={[styles.logoutButton, { borderColor: theme.colors.error }]}
        >
          Log out
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    paddingTop: 60,
    paddingBottom: 32,
    gap: 8,
  },
  headerText: {
    color: "#fff",
  },
  mutedHeaderText: {
    opacity: 0.88,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  card: {
    marginBottom: 4,
  },
  cardTitle: {
    fontWeight: "600",
    marginBottom: 12,
  },
  subheading: {
    marginTop: 12,
    marginBottom: 6,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  settingText: {
    flex: 1,
  },
  roleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  divider: {
    marginVertical: 8,
  },
  leftAlignedButtonContent: {
    justifyContent: "flex-start",
  },
  logoutButton: {
    marginTop: 4,
  },
});
