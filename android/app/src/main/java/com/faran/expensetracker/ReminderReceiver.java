package com.faran.expensetracker;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/**
 * Delivers 4x/day expense check-in notifications AND 3-days-before EMI
 * countdown alerts (also 4x/day).
 */
public class ReminderReceiver extends BroadcastReceiver {
    public static final String CHANNEL_DAILY = "moniq_daily";
    public static final String CHANNEL_EMI = "moniq_emi";

    @Override
    public void onReceive(Context context, Intent intent) {
        int slotCode = intent.getIntExtra("slot_code", 4101);
        int hour = intent.getIntExtra("hour", 9);
        int minute = intent.getIntExtra("minute", 0);
        boolean isTest = intent.getBooleanExtra("is_test", false);

        // Reschedule next day's alarm for this slot
        if (!isTest && CaptureStore.isNotifEnabled(context)) {
            NotificationScheduler.scheduleSlot(context, hour, minute, slotCode);
        }

        if (!CaptureStore.isNotifEnabled(context) && !isTest)
            return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                && context.checkSelfPermission(
                        Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            return;
        }

        ensureChannels(context);

        // 1. Daily check-in notification (Morning / Afternoon / Evening / Night)
        String title;
        String body;
        if (isTest) {
            title = "Hisaab reminders active";
            body = "You'll get 4 daily check-ins + EMI alerts starting 3 days before due date.";
        } else if (slotCode == 4101) {
            title = "Morning money check";
            body = "Log any breakfast, metro, or UPI spend to keep today's budget sharp.";
        } else if (slotCode == 4102) {
            title = "Afternoon check-in";
            body = "Quick pause — add your lunch or midday expenses in Hisaab.";
        } else if (slotCode == 4103) {
            title = "Evening nudge";
            body = "Any snacks, cab, or shopping spends today? Update Hisaab in 5 seconds.";
        } else {
            title = "Night wrap-up";
            body = "Review today's total spending and keep your logging streak alive!";
        }
        postNotification(context, CHANNEL_DAILY, slotCode, title, body);

        // 2. Check upcoming EMIs / Subscriptions & Udhar return dates (0 to 3 days
        // remaining)
        if (!isTest) {
            checkAndNotifyEmis(context);
            checkAndNotifyUdhar(context);
        }
    }

    private void checkAndNotifyUdhar(Context context) {
        try {
            JSONArray list = new JSONArray(CaptureStore.getLentJson(context));
            if (list.length() == 0)
                return;

            java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US);
            Calendar todayCal = Calendar.getInstance();
            todayCal.set(Calendar.HOUR_OF_DAY, 0);
            todayCal.set(Calendar.MINUTE, 0);
            todayCal.set(Calendar.SECOND, 0);
            todayCal.set(Calendar.MILLISECOND, 0);
            long todayMs = todayCal.getTimeInMillis();

            for (int i = 0; i < list.length(); i++) {
                JSONObject item = list.optJSONObject(i);
                if (item == null || item.optBoolean("settled", false))
                    continue;
                String dueDate = item.optString("dueDate", "");
                if (dueDate.isEmpty())
                    continue;
                java.util.Date parsed = sdf.parse(dueDate);
                if (parsed == null)
                    continue;
                long daysLeft = Math.round((parsed.getTime() - todayMs) / 86_400_000.0);
                if (daysLeft <= 3) {
                    String person = item.optString("person", "Friend");
                    long amt = Math.round(item.optDouble("amount", 0));
                    boolean isLent = "lent".equals(item.optString("direction", "lent"));
                    String when = daysLeft < 0
                            ? "overdue by " + Math.abs(daysLeft) + "d"
                            : daysLeft == 0 ? "DUE TODAY" : "due in " + daysLeft + "d";
                    String headline = (isLent ? "Udhar return " : "Return udhar ") + when + ": " + person;
                    String msg = (isLent ? person + " promised to return ₹" : "You promised to return ₹")
                            + amt + (item.optString("note", "").isEmpty() ? "" : " (" + item.optString("note") + ")");
                    postNotification(context, CHANNEL_EMI, 6000 + i, headline, msg);
                }
            }
        } catch (Exception ignored) {
        }
    }

    private void checkAndNotifyEmis(Context context) {
        try {
            JSONArray emis = new JSONArray(CaptureStore.getEmisJson(context));
            if (emis.length() == 0)
                return;

            Calendar now = Calendar.getInstance();
            int today = now.get(Calendar.DAY_OF_MONTH);
            int daysInMonth = now.getActualMaximum(Calendar.DAY_OF_MONTH);

            for (int i = 0; i < emis.length(); i++) {
                JSONObject e = emis.optJSONObject(i);
                if (e == null || e.optBoolean("paidThisMonth", false))
                    continue;
                int dueDay = Math.max(1, Math.min(31, e.optInt("day", 1)));
                int daysLeft = dueDay >= today ? (dueDay - today) : (daysInMonth - today + dueDay);
                if (daysLeft <= 3) {
                    String name = e.optString("name", "EMI");
                    String kind = e.optString("kind", "EMI");
                    long amt = Math.round(e.optDouble("amount", 0));
                    String when = daysLeft == 0 ? "DUE TODAY"
                            : daysLeft == 1 ? "due tomorrow" : "due in " + daysLeft + " days";
                    postNotification(
                            context,
                            CHANNEL_EMI,
                            5000 + i,
                            kind + " " + when + ": " + name,
                            "Amount: ₹" + amt + " — open Hisaab to mark it paid and keep your plan updated."
                    );
                }
            }
        } catch (Exception ignored) {
        }
    }

    private void postNotification(Context ctx, String channelId, int id, String title, String body) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null)
            return;

        Intent openIntent = new Intent(ctx, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(
                ctx, id, openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        android.app.Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new android.app.Notification.Builder(ctx, channelId)
                : new android.app.Notification.Builder(ctx);

        builder.setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new android.app.Notification.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setContentIntent(pi);

        nm.notify(id, builder.build());
    }

    public static void ensureChannels(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O)
            return;
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null)
            return;

        NotificationChannel daily = new NotificationChannel(
                CHANNEL_DAILY, "Daily Expense Reminders", NotificationManager.IMPORTANCE_DEFAULT);
        daily.setDescription("Morning, afternoon, evening, and night spending check-ins.");

        NotificationChannel emi = new NotificationChannel(
                CHANNEL_EMI, "EMI & Bill Alerts", NotificationManager.IMPORTANCE_HIGH);
        emi.setDescription("Alerts starting 3 days before an EMI or subscription is due (4x/day).");

        nm.createNotificationChannel(daily);
        nm.createNotificationChannel(emi);
    }
}
