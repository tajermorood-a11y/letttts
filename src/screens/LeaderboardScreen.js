// src/screens/LeaderboardScreen.js
// لوحة المتصدرين — تُفتح كـ modal من داخل PredictionsScreen

import React, { useState, useEffect } from "react";
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  ActivityIndicator, SafeAreaView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, radius, spacing } from "../theme/colors";
import { fetchLeaderboard } from "../api/predictionsApi";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function LeaderboardScreen({ navigation, route }) {
  const insets      = useSafeAreaInsets();
  const currentUser = route?.params?.currentUser;

  const [leaders,  setLeaders]  = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    fetchLeaderboard()
      .then(setLeaders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const renderItem = ({ item, index }) => {
    const isMe     = currentUser && item.id === currentUser.id;
    const medal    = MEDALS[index] || null;
    const rankText = medal || `#${index + 1}`;

    return (
      <View style={[styles.row, isMe && styles.rowMe]}>
        {/* Rank */}
        <Text style={[styles.rank, medal && styles.rankMedal]}>{rankText}</Text>

        {/* Name */}
        <View style={styles.nameWrap}>
          <Text style={[styles.name, isMe && styles.nameMe]} numberOfLines={1}>
            {item.display_name}
            {isMe ? "  (أنت)" : ""}
          </Text>
          <Text style={styles.username}>@{item.username}</Text>
        </View>

        {/* Points */}
        <View style={[styles.ptsBadge, index === 0 && styles.ptsBadgeGold]}>
          <Text style={[styles.pts, index === 0 && styles.ptsGold]}>
            {item.total_points}
          </Text>
          <Text style={styles.ptsLabel}>نقطة</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>لوحة المتصدرين 🏆</Text>
        <View style={{ width: 36 }} />
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={leaders}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={styles.sectionLabel}>
              {leaders.length} لاعب مسجّل
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.centered}>
              <Text style={styles.emptyText}>لا يوجد لاعبون بعد</Text>
            </View>
          }
          ListFooterComponent={<View style={{ height: insets.bottom + 24 }} />}
          contentContainerStyle={{ paddingHorizontal: spacing.lg }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.secondary,
    justifyContent: "center", alignItems: "center",
  },
  backIcon: { color: colors.foreground, fontSize: 14, fontFamily: fonts.bold },
  title: { color: colors.foreground, fontFamily: fonts.black, fontSize: 20 },
  sectionLabel: {
    color: colors.mutedForeground, fontFamily: fonts.regular,
    fontSize: 13, textAlign: "right",
    paddingVertical: spacing.md,
  },
  row: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  rowMe: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  rank: {
    color: colors.mutedForeground, fontFamily: fonts.bold,
    fontSize: 14, minWidth: 32, textAlign: "center",
  },
  rankMedal: { fontSize: 22 },
  nameWrap: { flex: 1, alignItems: "flex-end" },
  name: {
    color: colors.foreground, fontFamily: fonts.bold,
    fontSize: 15, textAlign: "right",
  },
  nameMe: { color: colors.primary },
  username: {
    color: colors.mutedForeground, fontFamily: fonts.regular,
    fontSize: 12, textAlign: "right",
  },
  ptsBadge: {
    alignItems: "center",
    backgroundColor: colors.secondary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    minWidth: 56,
  },
  ptsBadgeGold: { backgroundColor: "#F59E0B22" },
  pts: {
    color: colors.foreground, fontFamily: fonts.black, fontSize: 20,
  },
  ptsGold:  { color: "#F59E0B" },
  ptsLabel: { color: colors.mutedForeground, fontFamily: fonts.regular, fontSize: 10 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: 60 },
  emptyText: { color: colors.mutedForeground, fontFamily: fonts.regular, fontSize: 16 },
});
