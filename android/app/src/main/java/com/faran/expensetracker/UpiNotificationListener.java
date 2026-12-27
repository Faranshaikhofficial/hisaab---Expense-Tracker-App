package com.faran.expensetracker;

import android.app.Notification;
import android.content.Intent;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import org.json.JSONObject;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/**
 * Listens for UPI payment notifications from GPay, PhonePe, Paytm, BHIM, Amazon Pay, CRED, and WhatsApp Pay.
 */
public class UpiNotificationListener extends NotificationListenerService {
    private static final Set<String> WATCHED_PACKAGES = new HashSet<>(Arrays.asList(
            "com.google.android.apps.nbu.paisa.user", // Google Pay
            "com.phonepe.app",                        // PhonePe
            "net.one97.paytm",                        // Paytm
            "in.org.npci.upiapp",                     // BHIM
            "in.amazon.mShop.android.shopping",       // Amazon Pay
            "com.dreamplug.androidapp",               // CRED
            "com.whatsapp"                            // WhatsApp Pay (strictly regex-filtered)
    ));

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null || !CaptureStore.isUpiEnabled(this)) return;
        String pkg = sbn.getPackageName();
        if (pkg == null || !WATCHED_PACKAGES.contains(pkg)) return;

        Notification notification = sbn.getNotification();
        if (notification == null || notification.extras == null) return;
        Bundle extras = notification.extras;

        String title = charSeqToString(extras.getCharSequence(Notification.EXTRA_TITLE));
        String text = charSeqToString(extras.getCharSequence(Notification.EXTRA_TEXT));
        String bigText = charSeqToString(extras.getCharSequence(Notification.EXTRA_BIG_TEXT));
        String body = !bigText.isEmpty() ? bigText : text;
        String combined = (title + " " + body).trim();
        if (combined.length() < 6) return;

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
