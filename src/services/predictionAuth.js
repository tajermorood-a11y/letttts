// src/services/predictionAuth.js
// حفظ جلسة مستخدم التوقعات محلياً (AsyncStorage)
// بحيث لا يحتاج تسجيل دخول في كل مرة

import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "PREDICTION_USER";

export async function savePredictionSession(user) {
  await AsyncStorage.setItem(KEY, JSON.stringify(user));
}

export async function loadPredictionSession() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function clearPredictionSession() {
  await AsyncStorage.removeItem(KEY);
}
