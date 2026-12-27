# Hisaab — Know Your Money

Local-first personal expense tracker for Android and Web with a monochrome zinc-silver liquid-glass UI (`GradientWaves` + `GooeyDeleteConfirm`).

**100% on-device:** All transactions, budgets, splits, goals, EMIs, udhar records, OCR scans, and reminders stay strictly on your phone. No external server or cloud database.

## Features
- **5 Swipeable Tabs** (Instagram-style horizontal gesture carousel): `Today`, `History`, `Splits`, `Insights`, `Money`
- **Bank SMS Auto-Capture** (`SmsReceiver`) — detects debit/credit alerts, skips OTPs, separates bank name (`Kotak`, `HDFC`, `ICICI`, `SBI`, `Axis`, etc.) from actual UPI app
- **UPI Notification Listener** (`UpiNotificationListener`) — monitors GPay, PhonePe, Paytm, BHIM, Amazon Pay, CRED, and WhatsApp Pay with smart cross-source merging (`GPay · Kotak`)
- **Screenshot Share OCR** — share any UPI payment screenshot to **Hisaab** to auto-scan and log it offline using bundled **Google ML Kit Text Recognition**
- **Hinglish + English Voice Add** — native Android `RecognizerIntent` mic with live preview & 1-tap save
- **Interactive Expense Calendar + Home-Screen Widget** (`CalendarWidgetProvider`) — day-wise spend heatmap plus colored indicator dots for **Goals** (green), **Udhar return dates** (amber), and **EMIs** (blue)
- **Auto Saving Plans** — daily, weekly, and monthly saving targets computed automatically from goal deadline and surplus
- **Udhar Tracker** — quick return timelines (`1 Week` – `6 Months`), overdue countdown badges, and 1-tap WhatsApp reminder copy
- **4× Daily Check-in & 3-Day-Before EMI/Udhar Notifications** (`NotificationScheduler` + `ReminderReceiver`)
- **Backup & Restore** — CSV export and full JSON backup/restore to phone storage

## Build APK Locally
Requires JDK 21 and Android SDK (API 36) with Gradle 8.14.3:

```powershell
powershell -ExecutionPolicy Bypass -File .\build-apk.ps1
```

This builds `ExpenseTracker.apk` directly from the web assets (`index.html`, `style.css`, `gooey-ui.js`, `script.js`, `icons/`) and native Android code under `android/`.

## Run as Web / PWA
Open `index.html` directly in any browser, or serve locally over HTTP for offline PWA install support.
