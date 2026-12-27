# Hisaab — Know Your Money

<p align="center">
  <img src="icons/icon-192.png" alt="Hisaab Logo" width="96" height="96" />
</p>

<p align="center">
  A minimal, local-first personal expense tracker &amp; Android app built with a monochrome zinc-silver liquid glass UI, animated WebGL <code>GradientWaves</code>, on-device OCR, SMS/UPI auto-capture, smart goal saving plans, udhar tracking, and Instagram-style swipeable tabs.
</p>

---

## Features

- **100% Local-First &amp; Private:** No external backend or cloud database. All transactions, budgets, splits, goals, EMIs, and udhar records live inside your device (`localStorage` + private Android `SharedPreferences`).
- **Animated Monochrome UI:** Obsidian `#09090B` + zinc-silver `#a1a1aa` `GradientWaves` WebGL shader background, frosted glass cards, floating 5-slot dock with dead-center `+` button, light/dark themes, and an Originkit `GooeyDeleteConfirm` WebGL metaball delete control.
- **Instagram-Style Swipeable Tabs:** Smooth 1:1 finger-tracking horizontal carousel across **Today ↔ History ↔ Splits ↔ Insights ↔ Money**.
- **Native Android Auto-Capture:**
  - **Bank SMS Parser (`SmsReceiver`):** Captures debit/credit alerts automatically while skipping OTPs and separating bank names (`Kotak`, `HDFC`, `ICICI`, `SBI`, `Axis`, etc.) from actual UPI apps.
  - **UPI Notification Listener (`UpiNotificationListener`):** Tracks payments from **GPay, PhonePe, Paytm, BHIM, Amazon Pay, CRED,** and **WhatsApp Pay**, smartly merging with matching bank SMS entries (`GPay · Kotak`) instead of creating duplicates.
  - **Screenshot Share -> Auto-Add (On-Device Google ML Kit OCR):** Share any UPI payment screenshot to **Hisaab** from the Android Share sheet to scan offline and auto-log the expense.
- **Smart Voice Add:** Native Android `RecognizerIntent` (`en-IN` + Hinglish parser understanding `sau`, `dhai sau`, `hazaar`, `kal`, etc.) with live preview and one-tap save.
- **Interactive Expense Calendar + Home-Screen Widget (`CalendarWidgetProvider`):** Month heatmap calendar showing day-wise spending plus color-coded dots for **Goals**, **Udhar return dates**, and **EMIs/Bills** — mirrored on a live Android home-screen widget.
- **Udhar (Lent &amp; Borrowed) Tracker:** Quick return timeline chips (`1 Week`, `15 Days`, `1–6 Months`), countdown/overdue badges, 1-tap WhatsApp reminder copy with UPI ID, and 3-day-before notifications.
- **Goals with Auto Saving Plans:** Automatically calculates **daily, weekly, and monthly** savings targets and pace status based on your target, deadline, income, budget, and upcoming EMIs.
- **4× Daily Check-Ins &amp; EMI Alerts:** Morning (`09:00`), Afternoon (`13:30`), Evening (`18:30`), and Night (`21:30`) reminders plus high-priority alerts starting **3 days before** any unpaid EMI/subscription is due.
- **Splits, Insights &amp; Money Tools:** Splitwise-style group balances, 100-square **Where did it go?** waffle grid, fuzzy Hinglish **Ask your money** Q&amp;A, **Weekly Wrapped** story modal, **FD Calculator**, **Old vs New Tax Regime** estimator, CSV export, and JSON backup/restore.

---

## Project Structure

```text
├── index.html          # App shell, tabs carousel, dialogs & sheets
├── style.css           # Monochrome zinc-silver liquid glass design system
├── gooey-ui.js         # GradientWaves WebGL shader + GooeyDeleteConfirm port
├── script.js           # Local-first state, swipe engine, parsers & bridges
├── manifest.json       # PWA manifest
├── sw.js               # Offline service worker
├── icons/              # App & PWA icons
├── build-apk.ps1       # One-command Gradle APK builder
└── android/            # Native Android wrapper (Java + ML Kit OCR)
    └── app/src/main/java/com/faran/expensetracker/
        ├── MainActivity.java
        ├── PaymentParser.java
        ├── CaptureStore.java
        ├── SmsReceiver.java
        ├── UpiNotificationListener.java
        ├── NotificationScheduler.java
        ├── ReminderReceiver.java
        ├── BootReceiver.java
        └── CalendarWidgetProvider.java
```

---

## Build Android APK

**Requirements:** JDK 21, Android SDK (`compileSdk 36`, `build-tools 36.0.0`), Gradle 8.14+.

```powershell
powershell -ExecutionPolicy Bypass -File .\build-apk.ps1
```

This syncs the web assets into `android/app/src/main/assets/www`, compiles the app with bundled **Google ML Kit Text Recognition**, and outputs `ExpenseTracker.apk`.

---

## Run as Web App / PWA

Open `index.html` directly in any modern browser, or serve the root folder over HTTP/HTTPS for full offline PWA installation.

---

## Privacy Note

This repository intentionally excludes APKs, signing keystores, local build artifacts, and personal recordings. All financial tracking runs locally on the user's device.
