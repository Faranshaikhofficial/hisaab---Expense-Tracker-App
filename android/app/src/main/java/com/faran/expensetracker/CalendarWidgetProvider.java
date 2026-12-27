package com.faran.expensetracker;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.util.Calendar;
import java.util.Locale;

/**
 * Home-screen Month Calendar Widget showing day-wise expenses inside every date
 * cell.
 */
public class CalendarWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int id : appWidgetIds) {
            renderWidget(context, appWidgetManager, id);
        }
    }

    public static void updateAll(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, CalendarWidgetProvider.class));
        for (int id : ids) {
            renderWidget(context, mgr, id);
        }
    }

    private static void renderWidget(Context context, AppWidgetManager mgr, int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_calendar);
        Bitmap bmp = drawCalendarBitmap(context);
        views.setImageViewBitmap(R.id.widget_calendar_img, bmp);

        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.putExtra("open_calendar", true);
        PendingIntent pi = PendingIntent.getActivity(
                context, 9001, openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_calendar_root, pi);
        mgr.updateAppWidget(appWidgetId, views);
    }

    private static Bitmap drawCalendarBitmap(Context context) {
        int W = 900;
        int H = 620;
        Bitmap bmp = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);

        // Parse synced day-wise totals from JS
        JSONObject data;
        try {
            data = new JSONObject(CaptureStore.getCalendarWidgetJson(context));
        } catch (Exception e) {
            data = new JSONObject();
        }
        String monthLabel = data.optString("monthLabel",
                new java.text.SimpleDateFormat("MMM yyyy", Locale.US).format(Calendar.getInstance().getTime()));
        double monthTotal = data.optDouble("monthTotal", 0);
        JSONObject daysMap = data.optJSONObject("days");
        if (daysMap == null)
            daysMap = new JSONObject();
        JSONObject eventsMap = data.optJSONObject("events");
        if (eventsMap == null)
            eventsMap = new JSONObject();

        Calendar cal = Calendar.getInstance();
        int year = data.optInt("year", cal.get(Calendar.YEAR));
        int month = data.optInt("month", cal.get(Calendar.MONTH));
        int todayDay = (year == cal.get(Calendar.YEAR) && month == cal.get(Calendar.MONTH))
                ? cal.get(Calendar.DAY_OF_MONTH)
                : -1;

        cal.set(Calendar.YEAR, year);
        cal.set(Calendar.MONTH, month);
        cal.set(Calendar.DAY_OF_MONTH, 1);
        int firstDow = cal.get(Calendar.DAY_OF_WEEK) - 1; // 0 = Sun
        int totalDays = cal.getActualMaximum(Calendar.DAY_OF_MONTH);

        // Background squircle obsidian card
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(Color.parseColor("#0D0D10"));
        c.drawRoundRect(new RectF(0, 0, W, H), 44, 44, p);

        // Subtle glass top rim
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(2.5f);
        p.setColor(Color.argb(46, 255, 255, 255));
        c.drawRoundRect(new RectF(2, 2, W - 2, H - 2), 44, 44, p);
        p.setStyle(Paint.Style.FILL);

        // Header
        p.setColor(Color.parseColor("#F4F4F5"));
        p.setTextSize(40);
        p.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));
        c.drawText("Hisaab · " + monthLabel, 38, 66, p);

        p.setTextAlign(Paint.Align.RIGHT);
        p.setColor(Color.parseColor("#A1A1AA"));
        p.setTextSize(32);
        c.drawText("₹" + Math.round(monthTotal), W - 38, 66, p);
        p.setTextAlign(Paint.Align.CENTER);

        // Weekday headers
        String[] wk = { "S", "M", "T", "W", "T", "F", "S" };
        float padX = 28;
        float gridW = W - padX * 2;
        float colW = gridW / 7f;
        float startY = 108;
        p.setColor(Color.parseColor("#71717A"));
        p.setTextSize(22);
        for (int i = 0; i < 7; i++) {
            c.drawText(wk[i], padX + colW * i + colW / 2f, startY, p);
        }

        // Day cells (6 rows max)
        float cellTop = 128;
        float rowH = (H - cellTop - 24) / 6f;
        Paint numPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        numPaint.setTextAlign(Paint.Align.CENTER);
        numPaint.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));

        Paint amtPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        amtPaint.setTextAlign(Paint.Align.CENTER);

        for (int d = 1; d <= totalDays; d++) {
            int idx = firstDow + d - 1;
            int row = idx / 7;
            int col = idx % 7;
            float left = padX + col * colW + 4;
            float top = cellTop + row * rowH + 4;
            RectF rect = new RectF(left, top, left + colW - 8, top + rowH - 8);

            double spend = daysMap.optDouble(String.valueOf(d), 0);
            if (d == todayDay) {
                p.setColor(Color.parseColor("#F4F4F5"));
            } else if (spend >= 2000) {
                p.setColor(Color.argb(72, 255, 92, 108));
            } else if (spend >= 500) {
                p.setColor(Color.argb(58, 251, 191, 36));
            } else if (spend > 0) {
                p.setColor(Color.argb(36, 161, 161, 170));
            } else {
                p.setColor(Color.argb(18, 255, 255, 255));
            }
            c.drawRoundRect(rect, 16, 16, p);

            numPaint.setTextSize(24);
            numPaint.setColor(d == todayDay ? Color.parseColor("#09090B") : Color.parseColor("#F4F4F5"));
            c.drawText(String.valueOf(d), rect.centerX(), rect.top + 28, numPaint);

            if (spend > 0) {
                String lbl = spend >= 1000 ? String.format(Locale.US, "%.1fk", spend / 1000.0)
                        : String.valueOf(Math.round(spend));
                amtPaint.setTextSize(18);
                amtPaint.setColor(d == todayDay ? Color.parseColor("#27272A") : Color.parseColor("#D4D4D8"));
                c.drawText(lbl, rect.centerX(), rect.bottom - 14, amtPaint);
            }

            // Tiny indicator dots for Goals (green), Udhar (amber), EMIs (blue)
            org.json.JSONArray ev = eventsMap.optJSONArray(String.valueOf(d));
            if (ev != null && ev.length() > 0) {
                float dotY = rect.top + 12;
                float startX = rect.right - 12;
                for (int k = 0; k < Math.min(3, ev.length()); k++) {
                    String kind = ev.optString(k, "");
                    if ("goal".equals(kind))
                        p.setColor(Color.parseColor("#34D399"));
                    else if ("udhar".equals(kind))
                        p.setColor(Color.parseColor("#FBBF24"));
                    else
                        p.setColor(Color.parseColor("#60A5FA"));
                    c.drawCircle(startX - k * 10, dotY, 4.2f, p);
                }
            }
        }
        return bmp;
    }
}
