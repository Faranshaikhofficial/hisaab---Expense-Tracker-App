package com.faran.expensetracker;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Thread-safe SharedPreferences store for:
 * - auto-captured SMS/UPI/Screenshot queue (with smart cross-source merging instead of dropping GPay!)
 * - notification toggles (4x daily + EMI 3-day reminders)
 * - synced EMI plans & calendar day-wise totals for the home-screen Calendar Widget
 */
public final class CaptureStore {
    public static final String ACTION_CAPTURED = "com.faran.expensetracker.PAYMENT_CAPTURED";

    private static final String PREFS = "expensetracker_capture";
    private static final String KEY_QUEUE = "queue_json";
    private static final String KEY_SMS_ENABLED = "sms_enabled";
    private static final String KEY_UPI_ENABLED = "upi_enabled";
    private static final String KEY_NOTIF_ENABLED = "notif_enabled";
    private static final String KEY_TOTAL_CAPTURED = "total_captured";
    private static final String KEY_EMIS = "emis_json";
    private static final String KEY_GOALS = "goals_json";
    private static final String KEY_LENT = "lent_json";
    private static final String KEY_CAL_WIDGET = "calendar_widget_json";

    private CaptureStore() {}

    private static SharedPreferences prefs(Context ctx) {
        return ctx.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    public static boolean isSmsEnabled(Context ctx) {
        return prefs(ctx).getBoolean(KEY_SMS_ENABLED, true);
    }

    public static void setSmsEnabled(Context ctx, boolean enabled) {
        prefs(ctx).edit().putBoolean(KEY_SMS_ENABLED, enabled).apply();
    }

    public static boolean isUpiEnabled(Context ctx) {
        return prefs(ctx).getBoolean(KEY_UPI_ENABLED, true);
    }

    public static void setUpiEnabled(Context ctx, boolean enabled) {
        prefs(ctx).edit().putBoolean(KEY_UPI_ENABLED, enabled).apply();
    }

    public static boolean isNotifEnabled(Context ctx) {
        return prefs(ctx).getBoolean(KEY_NOTIF_ENABLED, true);
    }

    public static void setNotifEnabled(Context ctx, boolean enabled) {
        prefs(ctx).edit().putBoolean(KEY_NOTIF_ENABLED, enabled).apply();
    }

    public static int getTotalCaptured(Context ctx) {
        return prefs(ctx).getInt(KEY_TOTAL_CAPTURED, 0);
    }

    public static void saveEmisJson(Context ctx, String json) {
        prefs(ctx).edit().putString(KEY_EMIS, json == null ? "[]" : json).apply();
    }

    public static String getEmisJson(Context ctx) {
        return prefs(ctx).getString(KEY_EMIS, "[]");
    }

    public static void saveGoalsJson(Context ctx, String json) {
        prefs(ctx).edit().putString(KEY_GOALS, json == null ? "[]" : json).apply();
    }

    public static String getGoalsJson(Context ctx) {
        return prefs(ctx).getString(KEY_GOALS, "[]");
    }

    public static void saveLentJson(Context ctx, String json) {
        prefs(ctx).edit().putString(KEY_LENT, json == null ? "[]" : json).apply();
    }

    public static String getLentJson(Context ctx) {
        return prefs(ctx).getString(KEY_LENT, "[]");
    }

    public static void saveCalendarWidgetJson(Context ctx, String json) {
        prefs(ctx).edit().putString(KEY_CAL_WIDGET, json == null ? "{}" : json).apply();
    }

    public static String getCalendarWidgetJson(Context ctx) {
        return prefs(ctx).getString(KEY_CAL_WIDGET, "{}");
    }

    /**
     * Always enqueues parsed event so JS can either insert it OR smartly merge/upgrade
     * an existing matching entry (e.g. Kotak SMS arrives first, then GPay notification upgrades method -> GPay!).
     */
    public static synchronized boolean enqueue(Context ctx, JSONObject item, boolean isManual) {
        if (item == null) return false;
        SharedPreferences p = prefs(ctx);
        try {
            JSONArray queue = new JSONArray(p.getString(KEY_QUEUE, "[]"));
            if (!isManual) {
                // Coalesce identical source duplicates within same queue flush
                String newRef = item.optString("ref", "");
                double newAmt = item.optDouble("amount", 0);
                String newSrc = item.optString("source", "");
                for (int i = 0; i < queue.length(); i++) {
                    JSONObject q = queue.optJSONObject(i);
                    if (q == null) continue;
                    boolean sameRef = !newRef.isEmpty() && newRef.equalsIgnoreCase(q.optString("ref", ""));
                    boolean sameAmt = Math.abs(newAmt - q.optDouble("amount", -1)) < 0.01
                            && item.optString("type", "").equals(q.optString("type", ""));
                    if (sameRef || (sameAmt && newSrc.equals(q.optString("source", "")))) {
                        return false;
                    }
                    if (sameAmt) {
                        // Smart cross-source merge right inside queue!
                        String betterMethod = pickBetterMethod(q.optString("method", ""), item.optString("method", ""));
                        String betterTitle = pickBetterTitle(q.optString("title", ""), item.optString("title", ""));
                        String bank = !q.optString("bank", "").isEmpty() ? q.optString("bank", "") : item.optString("bank", "");
                        q.put("method", betterMethod);
                        q.put("title", betterTitle);
                        q.put("bank", bank);
                        if (!newRef.isEmpty() && q.optString("ref", "").isEmpty()) q.put("ref", newRef);
                        if ("upi".equals(newSrc)) q.put("source", "upi");
                        p.edit().putString(KEY_QUEUE, queue.toString()).apply();
                        return true;
                    }
                }
            }
            queue.put(item);
            p.edit()
                    .putString(KEY_QUEUE, queue.toString())
                    .putInt(KEY_TOTAL_CAPTURED, p.getInt(KEY_TOTAL_CAPTURED, 0) + 1)
                    .apply();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private static int methodRank(String m) {
        if ("GPay".equalsIgnoreCase(m) || "PhonePe".equalsIgnoreCase(m) || "Paytm".equalsIgnoreCase(m) || "Amazon Pay".equalsIgnoreCase(m)) return 3;
        if ("Credit Card".equalsIgnoreCase(m) || "Debit Card".equalsIgnoreCase(m)) return 2;
        if ("UPI".equalsIgnoreCase(m)) return 1;
        return 0;
    }

    private static String pickBetterMethod(String a, String b) {
        return methodRank(b) > methodRank(a) ? b : a;
    }

    private static String pickBetterTitle(String a, String b) {
        boolean aGeneric = a == null || a.isEmpty() || a.equalsIgnoreCase("UPI payment") || a.equalsIgnoreCase("Received payment");
        boolean bGeneric = b == null || b.isEmpty() || b.equalsIgnoreCase("UPI payment") || b.equalsIgnoreCase("Received payment");
        if (aGeneric && !bGeneric) return b;
        if (bGeneric && !aGeneric) return a;
        return b != null && b.length() >= 3 && b.length() <= 24 ? b : a;
    }

    public static synchronized String drainQueueJson(Context ctx) {
        SharedPreferences p = prefs(ctx);
        String raw = p.getString(KEY_QUEUE, "[]");
        if (!"[]".equals(raw)) {
            p.edit().putString(KEY_QUEUE, "[]").apply();
        }
        return raw;
    }
}
