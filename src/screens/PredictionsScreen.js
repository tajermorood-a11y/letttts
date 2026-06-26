// src/screens/PredictionsScreen.js
// الشاشة الرئيسية لقسم التوقعات
// تتحقق من الجلسة → إن لم تجد → تعرض شاشة الدخول
// بعد الدخول → تعرض مباريات اليوم مع خانات التوقع

import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, FlatList, ActivityIndicator,
  Alert, StyleSheet, TouchableOpacity, RefreshControl,
  SafeAreaView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, spacing, radius } from "../theme/colors";
import { fetchTodayMatches, fetchUserPredictions, savePrediction } from "../api/predictionsApi";
import { loadPredictionSession, clearPredictionSession } from "../services/predictionAuth";
import PredictionLoginScreen from "./PredictionLoginScreen";
import MatchPredictionCard   from "../components/MatchPredictionCard";

export default function PredictionsScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  // ── Auth state ────────────────────────────────────────────
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // ── Data state ────────────────────────────────────────────
  const [matches,     setMatches]     = useState([]);
  const [predictions, setPredictions] = useState({});
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);

  // ── Check saved session on mount ─────────────────────────
  useEffect(() => {
    loadPredictionSession().then((user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
  }, []);

  // ── Load matches + predictions ────────────────────────────
  const loadData = useCallback(async (isRefresh = false) => {
    if (!currentUser) return;
    try {
      if (isRefresh) setRefreshing(true);
      const [todayMatches, userPreds] = await Promise.all([
        fetchTodayMatches(),
        fetchUserPredictions(currentUser.id),
      ]);
      setMatches(todayMatches);
      setPredictions(userPreds);
    } catch (e) {
      Alert.alert("خطأ", "تعذّر تحميل المباريات. حاول مجدداً.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      setLoading(true);
      loadData();
    }
  }, [currentUser, loadData]);

  // ── Save prediction handler ───────────────────────────────
  const handleSavePrediction = async (matchId, homeGoals, awayGoals) => {
    const saved = await savePrediction(currentUser.id, matchId, homeGoals, awayGoals);
    setPredictions((prev) => ({ ...prev, [matchId]: saved }));
  };

  // ── Logout ────────────────────────────────────────────────
  const handleLogout = () => {
    Alert.alert(
      "تسجيل الخروج",
      "هل تريد الخروج من قسم التوقعات؟",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "خروج",
          style: "destructive",
          onPress: async () => {
            await clearPredictionSession();
            setCurrentUser(null);
            setMatches([]);
            setPredictions({});
          },
        },
      ]
    );
  };

  // ── Render ────────────────────────────────────────────────

  // 1. جاري التحقق من الجلسة
  if (authLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // 2. لم يسجل الدخول بعد
  if (!currentUser) {
    return <PredictionLoginScreen onLoginSuccess={setCurrentUser} />;
  }

  // 3. جاري تحميل البيانات
  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>جاري تحميل مباريات اليوم...</Text>
      </View>
    );
  }

  // ── Build flat list items ─────────────────────────────────
  const buildItems = () => {
    const items = [];
    // Header
    items.push({ key: "header", type: "header" });
    // Matches
    if (matches.length === 0) {
      items.push({ key: "empty", type: "empty" });
    } else {
      matches.forEach((m) =>
        items.push({ key: `match-${m.id}`, type: "match", match: m })
      );
    }
    return items;
  };

  const renderItem = ({ item }) => {
    switch (item.type) {
      case "header":
        return (
          <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
            {/* Top row: title + logout */}
            <View style={styles.headerTop}>
              <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                <Text style={styles.logoutText}>خروج</Text>
              </TouchableOpacity>
              <Text style={styles.screenTitle}>قسم التوقعات 🏆</Text>
              <TouchableOpacity
                style={styles.leaderBtn}
                onPress={() => navigation.navigate("Leaderboard", { currentUser })}
              >
                <Text style={styles.leaderBtnText}>🏅 المتصدرون</Text>
              </TouchableOpacity>
            </View>

            {/* User card */}
            <View style={styles.userCard}>
              <View style={styles.userRight}>
                <Text style={styles.userName}>{currentUser.display_name}</Text>
                <Text style={styles.userSub}>@{currentUser.username}</Text>
              </View>
              <View style={styles.pointsBox}>
                <Text style={styles.pointsNum}>{currentUser.total_points}</Text>
                <Text style={styles.pointsLabel}>نقطة</Text>
              </View>
            </View>

            {/* Date label */}
            <Text style={styles.dateLabel}>
              مباريات اليوم —{" "}
              {new Date().toLocaleDateString("ar-IQ", {
                weekday: "long", day: "numeric", month: "long",
              })}
            </Text>
          </View>
        );

      case "match":
        return (
          <MatchPredictionCard
            match={item.match}
            existingPrediction={predictions[item.match.id] || null}
            onSave={handleSavePrediction}
          />
        );

      case "empty":
        return (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📅</Text>
            <Text style={styles.emptyText}>لا توجد مباريات مجدولة اليوم</Text>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={buildItems()}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
            tintColor={colors.primary}
          />
        }
        ListFooterComponent={<View style={{ height: insets.bottom + 24 }} />}
        style={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: colors.background },
  list:    { flex: 1 },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.md,
  },
  loadingText: {
    color: colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  headerTop: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  screenTitle: {
    color: colors.foreground,
    fontFamily: fonts.black,
    fontSize: 22,
    textAlign: "right",
  },
  logoutBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoutText: {
    color: colors.mutedForeground,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  leaderBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  leaderBtnText: {
    color: colors.primary,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  userCard: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.lg,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  userRight: { alignItems: "flex-end" },
  userName: {
    color: colors.foreground,
    fontFamily: fonts.bold,
    fontSize: 18,
  },
  userSub: {
    color: colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize: 13,
    marginTop: 2,
  },
  pointsBox: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  pointsNum: {
    color: colors.primary,
    fontFamily: fonts.black,
    fontSize: 28,
  },
  pointsLabel: {
    color: colors.primary,
    fontFamily: fonts.medium,
    fontSize: 12,
  },
  dateLabel: {
    color: colors.mutedForeground,
    fontFamily: fonts.medium,
    fontSize: 13,
    textAlign: "right",
    marginBottom: spacing.sm,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 60,
    gap: spacing.md,
  },
  emptyIcon: { fontSize: 48 },
  emptyText: {
    color: colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
});
