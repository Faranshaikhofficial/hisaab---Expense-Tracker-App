package com.faran.expensetracker;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.provider.Telephony;
import android.telephony.SmsMessage;

import org.json.JSONObject;

/**
 * Intercepts incoming bank/UPI SMS messages, parses debit/credit amounts locally,
 * queues them in CaptureStore, and notifies MainActivity if active.
 */
public class SmsReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || !Telephony.Sms.Intents.SMS_RECEIVED_ACTION.equals(intent.getAction())) {
            return;
        }
        if (!CaptureStore.isSmsEnabled(context)) {
            return;
        }
        SmsMessage[] messages = Telephony.Sms.Intents.getMessagesFromIntent(intent);
        if (messages == null || messages.length == 0) return;

        StringBuilder fullBody = new StringBuilder();
        String sender = messages[0].getOriginatingAddress();
        for (SmsMessage msg : messages) {
            if (msg != null && msg.getMessageBody() != null) {
                fullBody.append(msg.getMessageBody()).append(' ');
            }
        }

        JSONObject parsed = PaymentParser.parseSmsOrNotification(fullBody.toString(), sender, "sms");
        if (parsed != null && CaptureStore.enqueue(context, parsed, false)) {
            Intent notify = new Intent(CaptureStore.ACTION_CAPTURED);
            notify.setPackage(context.getPackageName());
            context.sendBroadcast(notify);
        }
    }
}
