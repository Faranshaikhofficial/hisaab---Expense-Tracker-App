package com.faran.expensetracker;

import android.app.Notification;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import org.json.JSONObject;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/**
 * Listens strictly for REAL completed UPI payment notifications from GPay, PhonePe, Paytm, BHIM, Amazon Pay, CRED, and WhatsApp Pay.
 * Filters out ongoing banners, group summaries, promotional channels, loan ads, and marketing categories.
 */
public class UpiNotificationListener extends NotificationListenerService {
    private static final Set<String> WATCHED_PACKAGES = new HashSet<>(Arrays.asList(
            "com.google.android.apps.nbu.paisa.user", // Google Pay
            "com.phonepe.app",                        // PhonePe
            "net.one97.paytm",                        // Paytm
            "in.org.npci.upiapp",                     // BHIM
            "in.amazon.mShop.android.shopping",       // Amazon Pay
            "com.dreamplug.androidapp",               // CRED
            "com.whatsapp"                            // WhatsApp Pay (strictly confirmation-filtered)
    ));

    private static final String[] BLOCKED_CHANNEL_KEYWORDS = {
            "promo", "offer", "marketing", "reward", "loan", "campaign", "ads",
            "news", "recommend", "reminder", "banner", "engagement", "growth",
            "upsell", "digest", "summary", "deal", "credit", "insur", "gold",
            "invest", "mutual", "cashback", "scratch", "survey", "tip"
    };

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null || !CaptureStore.isUpiEnabled(this)) return;
        String pkg = sbn.getPackageName();
        if (pkg == null || !WATCHED_PACKAGES.contains(pkg)) return;

        Notification notification = sbn.getNotification();
        if (notification == null || notification.extras == null) return;

        // 1. Skip sticky/ongoing/foreground/group-summary notifications
        int flags = notification.flags;
        if ((flags & Notification.FLAG_ONGOING_EVENT) != 0
                || (flags & Notification.FLAG_NO_CLEAR) != 0
                || (flags & Notification.FLAG_GROUP_SUMMARY) != 0
                || (flags & Notification.FLAG_FOREGROUND_SERVICE) != 0) {
            return;
        }

        // 2. Skip non-transactional notification categories
        String category = notification.category;
        if (Notification.CATEGORY_PROMO.equals(category)
                || Notification.CATEGORY_RECOMMENDATION.equals(category)
                || Notification.CATEGORY_REMINDER.equals(category)
                || Notification.CATEGORY_SOCIAL.equals(category)
                || Notification.CATEGORY_EVENT.equals(category)) {
            return;
        }

        // 3. Skip promotional/marketing/loan notification channels (API 26+)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            String channelId = notification.getChannelId();
            if (channelId != null) {
                String ch = channelId.toLowerCase(Locale.ROOT);
                for (String bad : BLOCKED_CHANNEL_KEYWORDS) {
                    if (ch.contains(bad)) {
                        return;
                    }
                }
            }
        }

        Bundle extras = notification.extras;
        String title = charSeqToString(extras.getCharSequence(Notification.EXTRA_TITLE));
        String text = charSeqToString(extras.getCharSequence(Notification.EXTRA_TEXT));
        String bigText = charSeqToString(extras.getCharSequence(Notification.EXTRA_BIG_TEXT));
        String body = !bigText.isEmpty() ? bigText : text;
        String combined = (title + " " + body).trim();
        if (combined.length() < 8) return;

        JSONObject parsed = PaymentParser.parseSmsOrNotification(combined, pkg, "upi");
        if (parsed != null && CaptureStore.enqueue(this, parsed, false)) {
            Intent notify = new Intent(CaptureStore.ACTION_CAPTURED);
            notify.setPackage(getPackageName());
            sendBroadcast(notify);
        }
    }

    private static String charSeqToString(CharSequence cs) {
        return cs == null ? "" : cs.toString().trim();
    }
}
