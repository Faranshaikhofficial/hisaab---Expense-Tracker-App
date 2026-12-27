package com.faran.expensetracker;

import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Unified local parser for Bank SMS, UPI notifications, and payment screenshot OCR text.
 * Separates bank name (Kotak/HDFC/ICICI/SBI/Axis) from actual UPI app (GPay/PhonePe/Paytm).
 */
public final class PaymentParser {
    private PaymentParser() {}

    private static final Pattern OTP_RE = Pattern.compile(
            "\\b(otp|one[\\s-]?time[\\s-]?password|verification\\s+code|login\\s+code|cvv|do\\s+not\\s+share)\\b",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern SMS_PAY_RE = Pattern.compile(
            "(?:₹|INR|Rs)\\.?\\s*[0-9]|\\b(?:debited|credited|withdrawn|spent|deposited|sent|received|paid|transferred)\\b[^;\\n]{0,18}?[0-9]",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern CURRENCY_AMT_RE = Pattern.compile(
            "(?:₹|INR|Rs\\.?|Re\\.?)\\s*([0-9][0-9,]*(?:\\.[0-9]{1,2})?)",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern VERB_AMT_RE = Pattern.compile(
            "\\b(?:paid|sent|spent|debited|credited|received|withdrawn|deposited|transferred)\\b[^0-9\\n]{0,14}([0-9][0-9,]*(?:\\.[0-9]{1,2})?)",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern REF_RE = Pattern.compile(
            "\\b(?:utr|ref(?:erence)?(?:\\s*no\\.?)?|upi\\s*ref|txn(?:\\s*id)?|transaction\\s*id)[:\\s#-]*([A-Za-z0-9]{8,24})",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern MERCHANT_SMS_RE = Pattern.compile(
            "(?:\\bto\\b|\\bat\\b|\\bfor\\b|\\bfrom\\b|\\bpaid\\s+to\\b|\\bsent\\s+to\\b|\\breceived\\s+from\\b|\\binfo[:\\s]+|\\bvpa\\s+)\\s*([A-Za-z0-9][A-Za-z0-9 &._'-]{1,36})",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern STANDALONE_NUM_RE = Pattern.compile(
            "^\\s*([₹27RtF]?\\s*[0-9][0-9,]*(?:\\.[0-9]{1,2})?)\\s*$"
    );

    private static final Pattern NOISE_LINE_RE = Pattern.compile(
            "\\b(utr|ref|transaction\\s*id|upi\\s*id|google\\s*transaction|bank|account|a/c|powered\\s*by|split|share|download|view\\s*details|paid\\s*using|debited\\s*from|completed|successful|payment\\s*successful|money\\s*sent|done|kotak|hdfc|icici|sbi|axis|pnb|bob|idfc|federal|indusind|canara|yes\\s*bank|paytm|phonepe|gpay|google\\s*pay|bhim|cred|mahindra)\\b",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern BANK_NOISE_MERCHANT_RE = Pattern.compile(
            "(?i)^(your|a/c|account|xx\\d+|bank|upi|rs|inr|wallet|kotak|hdfc|icici|sbi|axis|pnb|idfc|indusind|federal|canara|ll|ii|hi|dear|sent|paid|received|payment|money|debited|credited|from|to|mahindra).*$"
    );

    private static final Pattern INCOME_RE = Pattern.compile(
            "\\b(credited|received|received\\s+from|salary|refund|cashback|deposited|money\\s+received|added\\s+to)\\b",
            Pattern.CASE_INSENSITIVE
    );

    public static JSONObject parseSmsOrNotification(String rawText, String senderOrPackage, String source) {
        if (rawText == null) return null;
        String text = rawText.replaceAll("\\s+", " ").trim();
        if (text.length() < 6) return null;

        if (OTP_RE.matcher(text).find() && !text.toLowerCase(Locale.ROOT).contains("debited")
                && !text.toLowerCase(Locale.ROOT).contains("credited")) {
            return null;
        }
        if (!SMS_PAY_RE.matcher(text).find()) {
            return null;
        }

        double amount = extractAmount(text, false);
        if (amount <= 0 || amount > 50_000_000) return null;

        String type = INCOME_RE.matcher(text).find() && !text.toLowerCase(Locale.ROOT).contains("debited")
                ? "income" : "expense";
        String bank = detectBank(text, senderOrPackage);
        String method = inferMethod(text, senderOrPackage, source);
        String title = extractMerchantFromText(text, type);
        String category = inferCategory(text + " " + title, type);
        String ref = extractRef(text);

        return buildJson(title, amount, category, method, bank, type, source, ref, text);
    }

    public static JSONObject parseScreenshotText(String ocrText) {
        if (ocrText == null) return null;
        String cleaned = ocrText.trim();
        if (cleaned.length() < 4) return null;

        String[] rawLines = cleaned.split("\\r?\\n");
        List<String> lines = new ArrayList<>();
        for (String l : rawLines) {
            String t = l.trim();
            if (!t.isEmpty()) lines.add(t);
        }
        String joined = String.join(" ", lines);

        double amount = extractAmount(joined, true);

        if (amount <= 0) {
            for (String line : lines) {
                if (line.length() > 16) continue;
                String lower = line.toLowerCase(Locale.ROOT);
                if (lower.contains(":") || lower.contains("/") || lower.contains("@")) continue;
                if (lower.matches(".*\\b(202\\d|am|pm|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\\b.*")) continue;
                String digitsOnly = line.replaceAll("[^0-9]", "");
                if (digitsOnly.length() >= 8) continue;

                Matcher m = STANDALONE_NUM_RE.matcher(line);
                if (m.matches()) {
                    double cand = parseCandidateWithRupeeFix(m.group(1));
                    if (cand >= 1 && cand <= 1_000_000) {
                        amount = cand;
                        break;
                    }
                }
            }
        }

        if (amount <= 0) return null;

        String type = INCOME_RE.matcher(joined).find() && !joined.toLowerCase(Locale.ROOT).contains("paid to")
                && !joined.toLowerCase(Locale.ROOT).contains("sent to")
                ? "income" : "expense";
        String bank = detectBank(joined, "");
        String method = inferMethod(joined, "", "screenshot");
        String title = extractMerchantFromScreenshot(lines, joined, type);
        String category = inferCategory(joined + " " + title, type);
        String ref = extractRef(joined);

        return buildJson(title, amount, category, method, bank, type, "screenshot", ref, joined);
    }

    public static String detectBank(String text, String sender) {
        String s = ((text == null ? "" : text) + " " + (sender == null ? "" : sender)).toLowerCase(Locale.ROOT);
        if (s.contains("kotak") || s.contains("kmbl")) return "Kotak";
        if (s.contains("hdfc")) return "HDFC";
        if (s.contains("icici")) return "ICICI";
        if (s.contains("sbi") || s.contains("state bank")) return "SBI";
        if (s.contains("axis")) return "Axis";
        if (s.contains("pnb") || s.contains("punjab national")) return "PNB";
        if (s.contains("idfc")) return "IDFC";
        if (s.contains("indusind")) return "IndusInd";
        if (s.contains("federal")) return "Federal";
        if (s.contains("canara")) return "Canara";
        if (s.contains("yes bank") || s.contains("yesb")) return "Yes Bank";
        if (s.contains("bob") || s.contains("baroda")) return "BOB";
        return "";
    }

    private static double parseCandidateWithRupeeFix(String rawToken) {
        String s = rawToken.trim().replace(",", "");
        if (s.startsWith("₹")) {
            s = s.substring(1).trim();
        } else if (s.length() >= 2 && (s.charAt(0) == 'R' || s.charAt(0) == 't' || s.charAt(0) == 'F')) {
            s = s.substring(1).trim();
        }
        try {
            return Double.parseDouble(s);
        } catch (Exception e) {
            return -1;
        }
    }

    private static double extractAmount(String text, boolean isScreenshot) {
        Matcher cm = CURRENCY_AMT_RE.matcher(text);
        if (cm.find()) {
            double v = safeNum(cm.group(1));
            if (v > 0) return v;
        }
        Matcher vm = VERB_AMT_RE.matcher(text);
        if (vm.find()) {
            double v = safeNum(vm.group(1));
            if (v > 0) return v;
        }
        if (isScreenshot) {
            Matcher weird = Pattern.compile("[¥€£Z]\\s*([0-9][0-9,]*(?:\\.[0-9]{1,2})?)").matcher(text);
            if (weird.find()) {
                double v = safeNum(weird.group(1));
                if (v > 0) return v;
            }
        }
        return -1;
    }

    private static double safeNum(String s) {
        try {
            return Double.parseDouble(s.replace(",", "").trim());
        } catch (Exception e) {
            return -1;
        }
    }

    private static String extractRef(String text) {
        Matcher m = REF_RE.matcher(text);
        if (m.find()) return m.group(1).toUpperCase(Locale.ROOT);
        Matcher twelve = Pattern.compile("\\b([0-9]{12})\\b").matcher(text);
        if (twelve.find()) return twelve.group(1);
        return "";
    }

    private static String extractMerchantFromText(String text, String type) {
        // 1. Prefer explicit VPA / Info / Paid to / Sent to / Received from
        Matcher vpa = Pattern.compile("(?:\\bvpa\\b|\\binfo[:\\s]+|\\bpaid\\s+to\\b|\\bsent\\s+to\\b|\\breceived\\s+from\\b|\\btransfer\\s+(?:to|from)\\b)\\s*([A-Za-z0-9][A-Za-z0-9 &._'@-]{1,36})", Pattern.CASE_INSENSITIVE).matcher(text);
        while (vpa.find()) {
            String raw = vpa.group(1);
            if (raw.contains("@")) raw = raw.substring(0, raw.indexOf('@'));
            String cand = cleanMerchant(raw);
            if (cand.length() >= 3 && !BANK_NOISE_MERCHANT_RE.matcher(cand).matches()) {
                return cand;
            }
        }
        // 2. Fallback to generic to/from/at/for while skipping bank names & "your Kotak A/c"
        Matcher m = MERCHANT_SMS_RE.matcher(text);
        while (m.find()) {
            String cand = cleanMerchant(m.group(1));
            if (cand.length() >= 3 && !BANK_NOISE_MERCHANT_RE.matcher(cand).matches()) {
                return cand;
            }
        }
        return type.equals("income") ? "Received payment" : "UPI payment";
    }

    private static String extractMerchantFromScreenshot(List<String> lines, String joined, String type) {
        for (int i = 0; i < lines.size(); i++) {
            String l = lines.get(i);
            Matcher inline = Pattern.compile(
                    "(?:paid\\s+to|sent\\s+to|paying|received\\s+from|payment\\s+to|transfer\\s+to|^to$)[:\\s]*(.*)",
                    Pattern.CASE_INSENSITIVE
            ).matcher(l.trim());
            if (inline.matches()) {
                String rest = inline.group(1).trim();
                if (rest.length() >= 2 && !NOISE_LINE_RE.matcher(rest).find()) {
                    return cleanMerchant(rest);
                }
                if (i + 1 < lines.size()) {
                    String next = lines.get(i + 1).trim();
                    if (next.length() >= 2 && !next.matches(".*@.*") && !NOISE_LINE_RE.matcher(next).find()) {
                        return cleanMerchant(next);
                    }
                }
            }
        }
        for (String line : lines) {
            if (line.length() < 3 || line.length() > 36) continue;
            if (line.contains("@") || line.contains(":") || line.matches(".*\\d{4,}.*")) continue;
            if (NOISE_LINE_RE.matcher(line).find()) continue;
            if (line.matches("[A-Za-z][A-Za-z .&'-]+")) {
                String cleaned = cleanMerchant(line);
                if (cleaned.length() >= 3) return cleaned;
            }
        }
        return extractMerchantFromText(joined, type);
    }

    private static String cleanMerchant(String s) {
        String out = s.replaceAll("(?i)\\s+(in\\s+your|from\\s+your|into\\s+your|to\\s+your|via|on|ref|using|from|upi|txnid|utr|avl|bal|not\\s+you|a/c|account|kotak|hdfc|icici|sbi|axis|bank\\b|mahindra).*$", "")
                .replaceAll("[^A-Za-z0-9 &.'-]", " ")
                .replaceAll("\\b[lI]{2}\\b", " ")
                .replaceAll("\\s+", " ")
                .trim();
        if (out.length() > 30) out = out.substring(0, 30).trim();
        return out;
    }

    public static String inferMethod(String text, String pkg, String source) {
        String p = (pkg == null ? "" : pkg).toLowerCase(Locale.ROOT);
        String t = (text == null ? "" : text).toLowerCase(Locale.ROOT);
        // Strongest signal: notification package name (100% accurate app!)
        if (p.contains("nbu.paisa") || t.contains("google pay") || t.contains("gpay") || t.contains("okaxis") || t.contains("okhdfcbank") || t.contains("okicici") || t.contains("oksbi")) {
            return "GPay";
        }
        if (p.contains("phonepe") || t.contains("phonepe") || t.contains("@ybl") || t.contains("@ibl") || t.contains("@axl")) {
            return "PhonePe";
        }
        if (p.contains("paytm") || t.contains("paytm")) {
            return "Paytm";
        }
        if (p.contains("dreamplug") || t.contains("cred")) {
            return "Credit Card";
        }
        if (p.contains("amazon") || t.contains("amazon pay")) {
            return "Amazon Pay";
        }
        if (p.contains("npci.upiapp") || t.contains("bhim")) {
            return "UPI";
        }
        if (t.contains("credit card") || t.matches(".*\\bcc\\s*xx\\d+.*")) {
            return "Credit Card";
        }
        if (t.contains("debit card")) {
            return "Debit Card";
        }
        if (t.contains("upi") || t.contains("@")) {
            return "UPI";
        }
        // If it's a bank SMS without UPI app info, return "Bank" (so a matching GPay/PhonePe notification can upgrade it!)
        return "sms".equals(source) ? "Bank" : "UPI";
    }

    public static String inferCategory(String text, String type) {
        String t = text.toLowerCase(Locale.ROOT);
        if ("income".equals(type)) {
            return (t.contains("refund") || t.contains("cashback")) ? "Refund" : "Salary";
        }
        if (t.matches(".*\\b(swiggy|zomato|blinkit|zepto|starbucks|cafe|coffee|dinner|lunch|food|dominos|kfc|mcdonald|restaurant|bakery|chai|tea|snack)\\b.*")) return "Food";
        if (t.matches(".*\\b(uber|ola|rapido|metro|irctc|flight|petrol|fuel|diesel|cab|bus|train|makemytrip|indigo|auto)\\b.*")) return "Travel";
        if (t.matches(".*\\b(amazon|flipkart|myntra|ajio|nykaa|shoe|mall|shop|meesho|zara|h&m)\\b.*")) return "Shopping";
        if (t.matches(".*\\b(netflix|spotify|prime|youtube|hotstar|icloud|subscription|apple)\\b.*")) return "Subscriptions";
        if (t.matches(".*\\b(pharmacy|apollo|doctor|clinic|hospital|medicine|gym|cult|medplus|1mg)\\b.*")) return "Health";
        if (t.matches(".*\\b(rent|landlord|flat|nobroker)\\b.*")) return "Rent";
        if (t.matches(".*\\b(emi|loan|bajaj|instalment)\\b.*")) return "EMI";
        if (t.matches(".*\\b(sip|mutual|stock|zerodha|groww|invest|upstox|kite)\\b.*")) return "Investments";
        if (t.matches(".*\\b(electric|jio|airtel|wifi|fiber|broadband|bill|recharge|water|gas|bescom)\\b.*")) return "Home";
        return "Other";
    }

    private static JSONObject buildJson(String title, double amount, String category, String method, String bank,
                                        String type, String source, String ref, String snippet) {
        try {
            Date now = new Date();
            String date = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(now);
            String time = new SimpleDateFormat("HH:mm", Locale.US).format(now);
            JSONObject obj = new JSONObject();
            obj.put("id", source + "-" + System.currentTimeMillis() + "-" + (int) (Math.random() * 999));
            obj.put("title", title.isEmpty() ? ("income".equals(type) ? "Received payment" : "UPI payment") : title);
            obj.put("amount", Math.round(amount * 100.0) / 100.0);
            obj.put("category", category);
            obj.put("method", method);
            obj.put("bank", bank == null ? "" : bank);
            obj.put("type", type);
            obj.put("date", date);
            obj.put("time", time);
            obj.put("source", source);
            obj.put("ref", ref);
            obj.put("timestamp", System.currentTimeMillis());
            obj.put("snippet", snippet.length() > 120 ? snippet.substring(0, 120) : snippet);
            return obj;
        } catch (Exception e) {
            return null;
        }
    }
}
