// src/components/MatchPredictionCard.js
// كارد مباراة واحدة مع حقول إدخال التوقع

import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Image,
} from "react-native";
import { colors, fonts, radius, spacing } from "../theme/colors";

const STATUS_LABELS = {
  upcoming: { label: "قادمة",   color: colors.primary },
  live:     { label: "مباشر ●", color: colors.live    },
  finished: { label: "انتهت",   color: colors.mutedForeground },
};

export default function MatchPredictionCard({ match, existingPrediction, onSave }) {
  const [home, setHome] = useState(
    existingPrediction ? String(existingPrediction.predicted_home) : ""
  );
  const [away, setAway] = useState(
    existingPrediction ? String(existingPrediction.predicted_away) : ""
  );
  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(!!existingPrediction);

  const statusInfo = STATUS_LABELS[match.status] || STATUS_LABELS.upcoming;
  const isFinished = match.status === "finished";
  const canEdit    = !isFinished;

  const handleSave = async () => {
    const h = parseInt(home, 10);
    const a = parseInt(away, 10);
    if (isNaN(h) || isNaN(a) || h < 0 || a < 0) return;
    setSaving(true);
    try {
      await onSave(match.id, h, a);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const pointsBadge = existingPrediction?.points_earned != null
    ? `+${existingPrediction.points_earned} نقطة`
    : null;

  return (
    <View style={styles.card}>
      {/* League + Time */}
      <View style={styles.topRow}>
        <Text style={styles.league}>{match.league}</Text>
        <View style={styles.statusRow}>
          <Text style={[styles.status, { color: statusInfo.color }]}>
            {statusInfo.label}
          </Text>
          <Text style={styles.time}>{match.match_time}</Text>
        </View>
      </View>

      {/* Teams + Scores */}
      <View style={styles.teamsRow}>
        {/* Home */}
        <View style={styles.team}>
          {match.home_logo ? (
            <Image source={{ uri: match.home_logo }} style={styles.logo} resizeMode="contain" />
          ) : (
            <View style={[styles.logo, styles.logoFallback]}>
              <Text style={styles.logoEmoji}>⚽</Text>
            </View>
          )}
          <Text style={styles.teamName} numberOfLines={2}>{match.home_team}</Text>
        </View>

        {/* Score / Prediction inputs */}
        <View style={styles.center}>
          {isFinished && match.home_score != null ? (
            <View style={styles.finalScore}>
              <Text style={styles.finalScoreText}>
                {match.home_score} - {match.away_score}
              </Text>
              <Text style={styles.finalLabel}>النتيجة النهائية</Text>
            </View>
          ) : (
            <View style={styles.vsBox}>
              <Text style={styles.vs}>VS</Text>
            </View>
          )}
        </View>

        {/* Away */}
        <View style={styles.team}>
          {match.away_logo ? (
            <Image source={{ uri: match.away_logo }} style={styles.logo} resizeMode="contain" />
          ) : (
            <View style={[styles.logo, styles.logoFallback]}>
              <Text style={styles.logoEmoji}>⚽</Text>
            </View>
          )}
          <Text style={styles.teamName} numberOfLines={2}>{match.away_team}</Text>
        </View>
      </View>

      {/* Prediction inputs */}
      <View style={styles.predRow}>
        <Text style={styles.predLabel}>توقعك:</Text>
        <View style={styles.inputsRow}>
          {/* Home input */}
          <TextInput
            style={[styles.input, !canEdit && styles.inputDisabled]}
            value={home}
            onChangeText={setHome}
            keyboardType="numeric"
            maxLength={2}
            placeholder="0"
            placeholderTextColor={colors.mutedForeground}
            editable={canEdit}
            textAlign="center"
          />
          <Text style={styles.dash}>-</Text>
          {/* Away input */}
          <TextInput
            style={[styles.input, !canEdit && styles.inputDisabled]}
            value={away}
            onChangeText={setAway}
            keyboardType="numeric"
            maxLength={2}
            placeholder="0"
            placeholderTextColor={colors.mutedForeground}
            editable={canEdit}
            textAlign="center"
          />
        </View>

        {/* Save button */}
        {canEdit && (
          <TouchableOpacity
            style={[
              styles.saveBtn,
              saved && styles.saveBtnSaved,
              (saving || home === "" || away === "") && styles.saveBtnDisabled,
            ]}
            onPress={handleSave}
            disabled={saving || home === "" || away === ""}
          >
            {saving ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Text style={styles.saveBtnText}>{saved ? "✓ محفوظ" : "موافق"}</Text>
            )}
          </TouchableOpacity>
        )}

        {/* Points badge */}
        {pointsBadge && (
          <View style={[
            styles.pointsBadge,
            existingPrediction.points_earned === 25 && styles.badgeGold,
            existingPrediction.points_earned === 5  && styles.badgeSilver,
            existingPrediction.points_earned === 1  && styles.badgeBronze,
          ]}>
            <Text style={styles.pointsText}>{pointsBadge}</Text>
          </View>
        )}
      </View>

      {/* Saved prediction summary */}
      {saved && !isFinished && (
        <Text style={styles.savedHint}>
          توقعك: {home} - {away}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  league: {
    color: colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize: 12,
    textAlign: "right",
  },
  statusRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: spacing.sm,
  },
  status: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  time: {
    color: colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize: 12,
  },
  teamsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.lg,
  },
  team: {
    flex: 1,
    alignItems: "center",
    gap: spacing.sm,
  },
  logo: {
    width: 52,
    height: 52,
  },
  logoFallback: {
    backgroundColor: colors.secondary,
    borderRadius: radius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  logoEmoji: { fontSize: 24 },
  teamName: {
    color: colors.foreground,
    fontFamily: fonts.bold,
    fontSize: 13,
    textAlign: "center",
  },
  center: {
    alignItems: "center",
    paddingHorizontal: spacing.md,
  },
  vsBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.secondary,
    justifyContent: "center",
    alignItems: "center",
  },
  vs: {
    color: colors.mutedForeground,
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  finalScore: { alignItems: "center" },
  finalScoreText: {
    color: colors.foreground,
    fontFamily: fonts.black,
    fontSize: 22,
  },
  finalLabel: {
    color: colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize: 10,
    marginTop: 2,
  },
  predRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  predLabel: {
    color: colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize: 13,
  },
  inputsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  input: {
    width: 44,
    height: 40,
    backgroundColor: colors.secondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.foreground,
    fontFamily: fonts.bold,
    fontSize: 18,
  },
  inputDisabled: {
    opacity: 0.5,
  },
  dash: {
    color: colors.mutedForeground,
    fontFamily: fonts.bold,
    fontSize: 18,
  },
  saveBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    minWidth: 72,
    alignItems: "center",
  },
  saveBtnSaved: {
    backgroundColor: colors.accent,
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveBtnText: {
    color: colors.white,
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  pointsBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.secondary,
  },
  badgeGold:   { backgroundColor: "#F59E0B" },
  badgeSilver: { backgroundColor: "#6B7280" },
  badgeBronze: { backgroundColor: "#92400E" },
  pointsText: {
    color: colors.white,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  savedHint: {
    color: colors.accent,
    fontFamily: fonts.regular,
    fontSize: 12,
    textAlign: "right",
    marginTop: spacing.sm,
  },
});
