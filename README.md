# Hisaab — Know Your Money (Android)

[![Download APK](https://img.shields.io/badge/Download_APK-Hisaab_v2.0.0_(44.7_MB)-09090B?style=for-the-badge&logo=android&logoColor=34D399)](https://github.com/Faranshaikhofficial/hisaab---Expense-Tracker-App/raw/main/Hisaab.apk)

**[Download APK Here (Hisaab.apk — v2.0.0)](https://github.com/Faranshaikhofficial/hisaab---Expense-Tracker-App/raw/main/Hisaab.apk)**

Local-first Android expense tracker with a monochrome zinc-silver liquid-glass UI (`GradientWaves` + `GooeyDeleteConfirm`).

**100% on-device & private:** All transactions, budgets, splits, goals, EMIs, udhar records, screenshot OCR scans, and reminders stay strictly inside your phone. No external server or cloud database.

---

## Install on Android
1. Tap **[Download APK Here](https://github.com/Faranshaikhofficial/hisaab---Expense-Tracker-App/raw/main/Hisaab.apk)** on your phone (`44.7 MB`, includes offline Google ML Kit OCR).
2. Open the downloaded **`Hisaab.apk`** and allow **Install unknown apps** if prompted.
3. Open **Hisaab → More → Settings** to enable:
   - **Bank SMS capture** (`Allow SMS`)
   - **UPI notifications** (`Enable access`) — GPay, PhonePe, Paytm, BHIM, Amazon Pay, CRED
   - **Daily & EMI alerts** (`Allow Alerts`) — 4× daily check-ins + 3-day-before EMI & Udhar alerts
4. *(Optional)* Long-press your home screen → **Widgets** → **Hisaab Calendar** for live day-wise expenses.

---

## Features
- **5 Swipeable Tabs** (Instagram-style horizontal swipe): `Today`, `History`, `Splits`, `Insights`, `Money`
- **Bank SMS Auto-Capture** (`SmsReceiver`) — detects real completed debit/credit alerts, blocks loan ads/recharge promos/OTPs/bill reminders/TRAI `-P` headers, separates bank name (`Kotak`, `HDFC`, `ICICI`, `SBI`, `Axis`, etc.) from actual UPI app
- **UPI Notification Listener** (`UpiNotificationListener`) — smart cross-source merging so GPay/PhonePe shows accurately instead of generic bank SMS (e.g. `GPay · Kotak`)
- **Screenshot Share OCR** — share any UPI payment screenshot to **Hisaab** to auto-scan and add it offline using bundled **Google ML Kit Text Recognition**
- **Hinglish + English Voice Add** — native Android mic (`RecognizerIntent`) with live preview & 1-tap save
- **Interactive Expense Calendar + Home-Screen Widget** (`CalendarWidgetProvider`) — day-wise spend heatmap + dots for **Goals** (green), **Udhar return dates** (amber), and **EMIs** (blue)
- **Impulse Guard (48h Cool-Off Purchase Advisor)** — check any tempted purchase against your live budget, work-hour cost, and active goal delay before buying; start a 48h timer or tap **Skip & Save** to track money saved
- **Udhar Tracker (with Partial Payments)** — quick return timelines (`1 Week` – `6 Months`), partial custom payment recording + updated return date + payment history, overdue badges, and 1-tap WhatsApp reminder copy
- **Savings Goals & Auto Saving Plans** — daily, weekly, and monthly saving targets computed automatically, custom deposits/withdrawals, and full goal history
- **4× Daily Check-in & 3-Day-Before EMI/Udhar Notifications** (`NotificationScheduler` + `ReminderReceiver`)
- **Export & Backup** — CSV export and full JSON backup/restore to phone storage

---

## Build From Source
Requires JDK 21 and Android SDK (API 36) with Gradle 8.14.3:

```powershell
powershell -ExecutionPolicy Bypass -File .\build-apk.ps1
```
