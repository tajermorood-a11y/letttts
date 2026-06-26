// src/api/predictionsApi.js
// Adapter: Supabase → matches + predictions + prediction_users

import { supabase } from "./supabaseClient";

// ── تسجيل الدخول: يوزر + باسورد ──────────────────────────
export async function loginPredictionUser(username, password) {
  const { data, error } = await supabase
    .from("prediction_users")
    .select("*")
    .eq("username", username.trim())
    .eq("password_hash", password)
    .single();

  if (error || !data) throw new Error("اسم المستخدم أو كلمة المرور غير صحيحة");
  return data;
}

// ── جلب مباريات اليوم ─────────────────────────────────────
export async function fetchTodayMatches() {
  const today = new Date().toISOString().split("T")[0];
  const { data, error } = await supabase
    .from("matches")
    .select("*")
    .eq("match_date", today)
    .order("match_time", { ascending: true });

  if (error) throw new Error(error.message);
  return data;
}

// ── جلب توقعات مستخدم معين لليوم ─────────────────────────
export async function fetchUserPredictions(userId) {
  const today = new Date().toISOString().split("T")[0];
  const { data, error } = await supabase
    .from("predictions")
    .select(`*, matches!inner(match_date)`)
    .eq("user_id", userId)
    .eq("matches.match_date", today);

  if (error) throw new Error(error.message);

  // تحويل إلى map: match_id → prediction
  const map = {};
  (data || []).forEach((p) => { map[p.match_id] = p; });
  return map;
}

// ── حفظ / تحديث توقع ─────────────────────────────────────
export async function savePrediction(userId, matchId, homeGoals, awayGoals) {
  const { data, error } = await supabase
    .from("predictions")
    .upsert(
      {
        user_id:        userId,
        match_id:       matchId,
        predicted_home: homeGoals,
        predicted_away: awayGoals,
        updated_at:     new Date().toISOString(),
      },
      { onConflict: "user_id,match_id" }
    )
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

// ── جلب ترتيب اللاعبين (Leaderboard) ─────────────────────
export async function fetchLeaderboard() {
  const { data, error } = await supabase
    .from("prediction_users")
    .select("id, display_name, username, total_points")
    .order("total_points", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}


// ── إنشاء حساب جديد ───────────────────────────────────────
export async function registerPredictionUser(username, password, displayName) {
  // تحقق أن اليوزر غير موجود
  const { data: existing } = await supabase
    .from("prediction_users")
    .select("id")
    .eq("username", username.trim())
    .maybeSingle();

  if (existing) throw new Error("اسم المستخدم مأخوذ، جرب اسماً آخر");

  const { data, error } = await supabase
    .from("prediction_users")
    .insert({
      username:      username.trim(),
      password_hash: password,
      display_name:  displayName.trim() || username.trim(),
      total_points:  0,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}
