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
 * Strict, bank-grade local parser for Bank SMS, UPI notifications, and payment screenshot OCR.
 * Blocks promotional ads, loan offers, recharge plans, OTPs, collect requests, and failed payments.
 * Separates bank name (Kotak/HDFC/ICICI/SBI/Axis) from actual UPI app (GPay/PhonePe/Paytm).
 */
public final class PaymentParser {
    private PaymentParser() {}

    // Hard-block OTP / security messages
    private static final Pattern OTP_RE = Pattern.compile(
            "\\b(otp|one[\\s-]?time[\\s-]?password|verification\\s+code|login\\s+code|cvv|do\\s+not\\s+share|upi\\s+pin|mpin|secret\\s+code)\\b",
            Pattern.CASE_INSENSITIVE
    );

    // Hard-block promos, loan ads, cashback offers, recharge plans, reminders, failed/pending/collect requests
    private static final Pattern PROMO_OR_NON_TXN_RE = Pattern.compile(
            "\\b("
                    // Loans & credit offers
                    + "pre[\\s-]?approved|instant\\s+loan|personal\\s+loan|business\\s+loan|home\\s+loan|car\\s+loan|"
                    + "get\\s+(?:a\\s+|an\\s+|instant\\s+)?loan|loan\\s+(?:of|up\\s*to|upto|offer|amount|approved|available)|"
                    + "eligible\\s+for|credit\\s+limit|apply\\s+now|check\\s+(?:your\\s+)?(?:eligibility|offer|score|now)|"
                    + "know\\s+more|avail\\s+now|no[\\s-]?cost\\s+emi|low\\s+interest|interest\\s+rate|upgrade\\s+(?:your\\s+)?card|"
                    + "cibil|credit\\s+score|zero\\s+processing|paperless\\s+loan|easy\\s+emi|get\\s+cash|quick\\s+cash|"
                    // Cashback ads / promos / coupons
                    + "cashback\\s+up\\s*to|win\\s+up\\s*to|earn\\s+up\\s*to|save\\s+up\\s*to|get\\s+up\\s*to|"
                    + "up\\s*to\\s*(?:₹|rs\\.?|inr)|upto\\s*(?:₹|rs\\.?|inr)|"
                    + "flat\\s*(?:₹|rs\\.?|inr)?\\s*[0-9]+\\s*(?:off|cashback)|"
                    + "discount|voucher|coupon|promo\\s*code|scratch\\s*card|spin\\s+(?:&|and|to)\\s+win|jackpot|lucky\\s+draw|"
                    + "reward\\s+points|exclusive\\s+offer|special\\s+offer|limited\\s+(?:time|period)|hurry|"
                    + "t\\s*&\\s*c|terms\\s*(?:&|and)?\\s*apply|congratulations|congrats|claim\\s+now|"
                    + "unlock\\s+|tap\\s+to\\s+(?:claim|know|win|check|unlock|explore|pay|recharge|view|apply|get|grab)|"
                    + "refer\\s+(?:&|and)\\s+earn|invite\\s+(?:friends|now)|grab\\s+(?:the\\s+|this\\s+)?(?:offer|deal)|"
                    + "cashback\\s+on\\s+(?:your|first|next)|on\\s+your\\s+(?:next|first)\\s+(?:payment|order|recharge|txn)|"
                    + "save\\s+(?:₹|rs\\.?|inr)\\s*[0-9]|"
                    // Recharge / telecom / plan marketing
                    + "recharge\\s+(?:now|today|with|your|plan|pack|before|immediately|for)|"
                    + "plan\\s+(?:expires?|expiring|ended|is\\s+due|starts|benefits|validity)|"
                    + "validity|data\\s+pack|gb\\s*/\\s*day|unlimited\\s+(?:calls?|5g|data)|"
                    + "free\\s+(?:data|calls?|trial|delivery|gb)|"
                    + "pay\\s+(?:your\\s+)?rent\\s+(?:via|with|using|on)|rent\\s+payment\\s+offer|"
                    + "days?\\s+(?:validity|left|remaining|plan|pack|free)|"
                    // Bill / EMI / future / scheduled reminders (NOT completed payments!)
                    + "will\\s+be\\s+(?:debited|charged|deducted|auto[\\s-]?debited)|to\\s+be\\s+debited|"
                    + "scheduled\\s+(?:for|on)|due\\s+(?:on|soon|today|tomorrow|in\\s+\\d)|last\\s+date|"
                    + "bill\\s+(?:is\\s+)?(?:due|generated|ready|reminder)|emi\\s+(?:is\\s+)?(?:due|reminder)|"
                    + "premium\\s+(?:is\\s+)?due|minimum\\s+due|total\\s+due|amount\\s+due|"
                    + "auto[\\s-]?debit\\s+(?:alert|scheduled|reminder)|reminder|don'?t\\s+miss|"
                    + "mandate\\s+(?:created|registered|paused|cancelled|revoked|set\\s*up|reminder)|"
                    + "autopay\\s+(?:created|set\\s*up|registered|reminder|paused|failed|cancelled)|"
                    // Failed / pending / collect / payment requests
                    + "failed|declined|unsuccessful|cancelled|canceled|rejected|timed\\s*out|"
                    + "pending|initiated|in\\s+progress|under\\s+process|"
                    + "collect\\s+request|payment\\s+request|requested\\s+(?:you|money|₹|rs\\.?|inr)|"
                    + "has\\s+requested|wants\\s+(?:₹|rs\\.?|inr)|approve\\s+(?:request|payment|mandate)|"
                    // Investments / insurance / upsells
                    + "invest\\s+(?:now|in|today|₹|rs\\.?)|mutual\\s+funds?|digital\\s+gold|buy\\s+gold|buy\\s+silver|"
                    + "insurance|policy\\s+(?:expires?|renewal|offer|premium)|renew\\s+(?:now|today|your)|"
                    + "term\\s+plan|health\\s+cover|sip\\s+starting|starting\\s+(?:at|from)|"
                    + "earn\\s+interest|per\\s+annum|p\\.a\\.|book\\s+(?:now|your|tickets?)|order\\s+now|"
                    + "flat\\s+\\d+%\\s*off|\\d+%\\s*(?:off|cashback|discount)"
                    + ")\\b",
            Pattern.CASE_INSENSITIVE
    );

    // Promotional SMS sender header indicators (India DLT uses -P suffix for Promotional!)
    private static final Pattern PROMO_SENDER_SUFFIX_RE = Pattern.compile(".*-P$", Pattern.CASE_INSENSITIVE);
    private static final Pattern TELECOM_SENDER_RE = Pattern.compile(
            "(jio|airtel|voda|vicare|vi-|bsnl|myjio|idea|tata\\s*sky|dish\\s*tv|bajfin|loan|credit|promo|offer|deal|shop|flipk|amazn|zomato|swiggy|myntra|meesho)",
            Pattern.CASE_INSENSITIVE
    );

    // Strict completed bank context (account mask, UPI, UTR/ref, card, balance, rails)
    private static final Pattern BANK_CONTEXT_RE = Pattern.compile(
            "\\b(a/c|acct?|account|card|upi|vpa|utr|ref(?:\\.?\\s*no\\.?)?|txn|imps|neft|rtgs|avl\\.?\\s*bal|available\\s*bal|bal\\s*[:\\.]|xx\\d{2,4}|x{2,}\\d{2,4}|\\*{2,}\\d{2,4})\\b",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern STRICT_DEBIT_VERB_RE = Pattern.compile(
            "\\b(debited|withdrawn|spent|deducted|charged)\\b",
            Pattern.CASE_INSENSITIVE
    );
    private static final Pattern STRICT_CREDIT_VERB_RE = Pattern.compile(
            "\\b(credited|deposited|refunded)\\b",
            Pattern.CASE_INSENSITIVE
    );
    private static final Pattern SOFT_DEBIT_VERB_RE = Pattern.compile(
            "\\b(sent|paid|transferred)\\b",
            Pattern.CASE_INSENSITIVE
    );
    private static final Pattern SOFT_CREDIT_VERB_RE = Pattern.compile(
            "\\b(received)\\b",
            Pattern.CASE_INSENSITIVE
    );

    // Strict completed UPI notification confirmation patterns
    private static final Pattern UPI_CONFIRMED_DEBIT_RE = Pattern.compile(
            "(?:\\b(?:you\\s+)?paid\\s+(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9]"
                    + "|\\bsent\\s+(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9]"
                    + "|(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9][0-9,]*(?:\\.[0-9]{1,2})?\\s+(?:paid|sent|debited|transferred|deducted)\\b"
                    + "|\\bpayment\\s+of\\s+(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9][^\\n]{0,45}\\b(?:successful|completed|done|sent|paid|debited)\\b"
                    + "|\\b(?:debited|deducted)\\s+(?:by|for|with|of)?\\s*(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9]"
                    + "|\\bmoney\\s+sent\\b[^\\n]{0,20}(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9]"
                    + "|\\bpaid\\s+(?:successfully|to)\\b[^\\n]{0,35}(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9])",
            Pattern.CASE_INSENSITIVE
    );
    private static final Pattern UPI_CONFIRMED_CREDIT_RE = Pattern.compile(
            "(?:\\breceived\\s+(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9]"
                    + "|(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9][0-9,]*(?:\\.[0-9]{1,2})?\\s+(?:received|credited|deposited|refunded)\\b"
                    + "|\\b(?:credited|deposited)\\s+(?:by|for|with|of|to)?\\s*(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9]"
                    + "|\\bmoney\\s+received\\b[^\\n]{0,20}(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9]"
                    + "|\\brefund(?:ed)?\\s+(?:of\\s+)?(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9]"
                    + "|\\bpayment\\s+of\\s+(?:₹|inr|rs\\.?|re\\.?)\\s*[0-9][^\\n]{0,45}\\b(?:received|credited)\\b)",
            Pattern.CASE_INSENSITIVE
    );

    // Strip balance fragments so we never mistake "Avl Bal Rs.45,000" for the transaction amount
    private static final Pattern BALANCE_CLAUSE_RE = Pattern.compile(
            "(?:avl\\.?\\s*bal(?:ance)?|available\\s*(?:bal(?:ance)?|limit)|bal(?:ance)?|total\\s*bal(?:ance)?|clr\\.?\\s*bal(?:ance)?|limit)\\s*[:\\-]?(?:\\s*is)?\\s*(?:₹|inr|rs\\.?)?\\s*[0-9][0-9,]*(?:\\.[0-9]{1,2})?",
            Pattern.CASE_INSENSITIVE
    );

    // Amount immediately attached to a completed transaction verb (highest priority!)
    private static final Pattern TXN_ANCHORED_AMT_RE = Pattern.compile(
            "(?:\\b(?:debited|credited|withdrawn|spent|deducted|deposited|refunded|paid|sent|received|transferred|payment\\s+of)\\b"
                    + "(?:\\s+(?:by|for|with|of|amount|rs|inr|re|a/c))?\\s*[:\\-]?\\s*"
                    + "(?:₹|inr|rs\\.?|re\\.?)?\\s*([0-9][0-9,]*(?:\\.[0-9]{1,2})?))",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern AMT_BEFORE_VERB_RE = Pattern.compile(
            "(?:₹|inr|rs\\.?|re\\.?)\\s*([0-9][0-9,]*(?:\\.[0-9]{1,2})?)\\s+(?:has\\s+been\\s+|was\\s+|is\\s+)?(?:debited|credited|withdrawn|spent|deducted|deposited|refunded|paid|sent|received|transferred)\\b",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern CURRENCY_AMT_RE = Pattern.compile(
            "(?:₹|INR|Rs\\.?|Re\\.?)\\s*([0-9][0-9,]*(?:\\.[0-9]{1,2})?)",
            Pattern.CASE_INSENSITIVE
    );

    // Reject amounts right after promo words (even in edge cases)
    private static final Pattern BAD_AMT_PREFIX_RE = Pattern.compile(
            "(?:up\\s*to|upto|win|earn|save|get|flat|worth|bonus|limit|starting|min|max|recharge|plan)\\s*(?:of\\s+)?(?:₹|inr|rs\\.?)?\\s*$",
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

    private static final Pattern DURATION_TITLE_RE = Pattern.compile(
            "^\\d+\\s*(?:days?|months?|weeks?|years?|hrs?|hours?|mins?|gb|mb|tb)$",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern NOISE_LINE_RE = Pattern.compile(
            "\\b(utr|ref|transaction\\s*id|upi\\s*id|google\\s*transaction|bank|account|a/c|powered\\s*by|split|share|download|view\\s*details|paid\\s*using|debited\\s*from|completed|successful|payment\\s*successful|money\\s*sent|done|kotak|hdfc|icici|sbi|axis|pnb|bob|idfc|federal|indusind|canara|yes\\s*bank|paytm|phonepe|gpay|google\\s*pay|bhim|cred|mahindra)\\b",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern BANK_NOISE_MERCHANT_RE = Pattern.compile(
            "(?i)^(your|a/c|account|xx\\d+|bank|upi|rs|inr|wallet|kotak|hdfc|icici|sbi|axis|pnb|idfc|indusind|federal|canara|ll|ii|hi|dear|sent|paid|received|payment|money|debited|credited|from|to|mahindra|upi\\s+ref|\\d+\\s*days?).*$"
    );

    private static final Pattern INCOME_RE = Pattern.compile(
            "\\b(credited|received|received\\s+from|salary|refund|refunded|cashback|deposited|money\\s+received|added\\s+to)\\b",
            Pattern.CASE_INSENSITIVE
    );

    public static JSONObject parseSmsOrNotification(String rawText, String senderOrPackage, String source) {
        if (rawText == null) return null;
        String text = rawText.replaceAll("\\s+", " ").trim();
        if (text.length() < 8) return null;

        // 1. Always reject OTP / PIN / security messages
        if (OTP_RE.matcher(text).find()) {
            return null;
        }

        // 2. Hard-reject promotional, loan offer, recharge plan, reminder, collect-request & failed messages
        if (PROMO_OR_NON_TXN_RE.matcher(text).find()) {
            return null;
        }

        String sender = senderOrPackage == null ? "" : senderOrPackage.trim();
        String type;

        if ("sms".equals(source)) {
            // India DLT promotional sender suffix (-P)
            if (PROMO_SENDER_SUFFIX_RE.matcher(sender).matches()) {
                return null;
            }
            boolean hasBankCtx = BANK_CONTEXT_RE.matcher(text).find();
            boolean strictDebit = STRICT_DEBIT_VERB_RE.matcher(text).find();
            boolean strictCredit = STRICT_CREDIT_VERB_RE.matcher(text).find();
            boolean softDebit = SOFT_DEBIT_VERB_RE.matcher(text).find();
            boolean softCredit = SOFT_CREDIT_VERB_RE.matcher(text).find();

            // Telecom/merchant promo SMS never pass unless strict bank debit/credit + account context
            if (TELECOM_SENDER_RE.matcher(sender).find() && !((strictDebit || strictCredit) && hasBankCtx)) {
                return null;
            }

            // Require a REAL completed bank transaction verb + bank context
            boolean isRealDebit = strictDebit && hasBankCtx || (softDebit && hasBankCtx);
            boolean isRealCredit = strictCredit && hasBankCtx || (softCredit && hasBankCtx);
            if (!isRealDebit && !isRealCredit) {
                return null;
            }

            // Disallow rhetorical ad questions like "Spent ₹500?" without debit/credit verb
            if (text.contains("?") && !strictDebit && !strictCredit) {
                return null;
            }

            type = isRealCredit && !isRealDebit ? "income" : "expense";
        } else if ("upi".equals(source)) {
            // Strict completed UPI payment notification check (blocks PhonePe/Paytm/GPay promo banners!)
            boolean confirmedDebit = UPI_CONFIRMED_DEBIT_RE.matcher(text).find();
            boolean confirmedCredit = UPI_CONFIRMED_CREDIT_RE.matcher(text).find();
            if (!confirmedDebit && !confirmedCredit) {
                return null;
            }
            type = confirmedCredit && !confirmedDebit ? "income" : "expense";
        } else {
            return null;
        }

        // 3. Extract the transaction amount (strip Avl Bal first so balance is never picked!)
        String textNoBal = BALANCE_CLAUSE_RE.matcher(text).replaceAll(" ");
        double amount = extractStrictAmount(textNoBal);
        if (amount <= 0 || amount > 10_000_000) return null;

        // Guard: ignore ₹1 / ₹2 mandates unless explicitly credited/refunded/paid to a named person
        String ref = extractRef(text);
        if ("upi".equals(source) && amount <= 1.0 && !text.toLowerCase(Locale.ROOT).contains("paid to")
                && !text.toLowerCase(Locale.ROOT).contains("sent to") && ref.isEmpty() && !INCOME_RE.matcher(text).find()) {
            return null;
        }

        String bank = detectBank(text, sender);
        String method = inferMethod(text, sender, source);
        String title = extractMerchantFromText(text, type);
        if (DURATION_TITLE_RE.matcher(title).matches()) {
            title = "income".equals(type) ? "Received payment" : "UPI payment";
        }
        String category = inferCategory(title + " " + cleanForCategory(text), type);

        return buildJson(title, amount, category, method, bank, type, source, ref, text);
    }

    /**
     * Parses OCR text extracted from a GPay / PhonePe / Paytm / BHIM / Bank payment screenshot.
     * Screenshot scanning is user-initiated (Share -> Hisaab), so it allows confirmation layouts without SMS verbs.
     */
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
        String joinedNoBal = BALANCE_CLAUSE_RE.matcher(joined).replaceAll(" ");

        double amount = extractAmountForScreenshot(joinedNoBal);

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
        if (DURATION_TITLE_RE.matcher(title).matches()) {
            title = "income".equals(type) ? "Received payment" : "UPI payment";
        }
        String category = inferCategory(title + " " + joined, type);
        String ref = extractRef(joined);

        return buildJson(title, amount, category, method, bank, type, "screenshot", ref, joined);
    }

    private static String cleanForCategory(String text) {
        // Avoid matching "emi" inside unrelated words or "rent" inside "different"/"current"/"parent"
        return text.replaceAll("(?i)\\b(different|current|parent|transparent|apparent|item|time|system)\\b", " ");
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

    private static double extractStrictAmount(String text) {
        // 1. Highest priority: amount immediately before verb ("₹500 sent to Rahul")
        Matcher before = AMT_BEFORE_VERB_RE.matcher(text);
        if (before.find()) {
            String prefix = text.substring(Math.max(0, before.start() - 22), before.start());
            if (!BAD_AMT_PREFIX_RE.matcher(prefix).find()) {
                double v = safeNum(before.group(1));
                if (v > 0) return v;
            }
        }
        // 2. Next priority: amount immediately after verb ("debited by Rs.1800.00", "Paid ₹250 to")
        Matcher anchored = TXN_ANCHORED_AMT_RE.matcher(text);
        while (anchored.find()) {
            double v = safeNum(anchored.group(1));
            // Skip tiny accidental numbers like "debited from A/c 12" when a real currency amount exists
            String matched = anchored.group(0).toLowerCase(Locale.ROOT);
            boolean hasCurrency = matched.contains("₹") || matched.contains("rs") || matched.contains("inr") || matched.contains("re");
            if (v > 0 && (hasCurrency || v >= 1)) {
                return v;
            }
        }
        // 3. Fallback: explicit currency amount NOT preceded by promo prefix
        Matcher cm = CURRENCY_AMT_RE.matcher(text);
        while (cm.find()) {
            String prefix = text.substring(Math.max(0, cm.start() - 22), cm.start());
            if (BAD_AMT_PREFIX_RE.matcher(prefix).find()) continue;
            double v = safeNum(cm.group(1));
            if (v > 0) return v;
        }
        return -1;
    }

    private static double extractAmountForScreenshot(String text) {
        Matcher cm = CURRENCY_AMT_RE.matcher(text);
        if (cm.find()) {
            double v = safeNum(cm.group(1));
            if (v > 0) return v;
        }
        Matcher anchored = TXN_ANCHORED_AMT_RE.matcher(text);
        if (anchored.find()) {
            double v = safeNum(anchored.group(1));
            if (v > 0) return v;
        }
        Matcher weird = Pattern.compile("[¥€£Z]\\s*([0-9][0-9,]*(?:\\.[0-9]{1,2})?)").matcher(text);
        if (weird.find()) {
            double v = safeNum(weird.group(1));
            if (v > 0) return v;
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
        // 1. Prefer explicit recipient/sender keywords (separate patterns so "from Kotak ... to AADIL" never gets swallowed!)
        String[] pats = {
                "\\b(?:paid\\s+to|sent\\s+to|transfer(?:red)?\\s+to|vpa)\\s*[:\\-]?\\s*([A-Za-z0-9][A-Za-z0-9 &._'@-]{1,36})",
                "\\b(?:received\\s+from|transfer(?:red)?\\s+from|info[:\\s]+)\\s*([A-Za-z0-9][A-Za-z0-9 &._'@-]{1,36})",
                "\\bto\\s+([A-Za-z0-9][A-Za-z0-9 &._'@-]{1,36})",
                "\\bat\\s+([A-Za-z0-9][A-Za-z0-9 &._'@-]{1,36})",
                "\\bfrom\\s+([A-Za-z0-9][A-Za-z0-9 &._'@-]{1,36})"
        };
        for (String ps : pats) {
            Matcher m = Pattern.compile(ps, Pattern.CASE_INSENSITIVE).matcher(text);
            while (m.find()) {
                String raw = m.group(1);
                if (raw.contains("@")) raw = raw.substring(0, raw.indexOf('@'));
                String cand = cleanMerchant(raw);
                if (cand.length() >= 3 && !DURATION_TITLE_RE.matcher(cand).matches() && !BANK_NOISE_MERCHANT_RE.matcher(cand).matches()) {
                    return cand;
                }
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
                if (cleaned.length() >= 3 && !DURATION_TITLE_RE.matcher(cleaned).matches()) return cleaned;
            }
        }
        return extractMerchantFromText(joined, type);
    }

    private static String cleanMerchant(String s) {
        String out = s.replaceAll("(?i)\\s+(in\\s+your|from\\s+your|into\\s+your|to\\s+your|via|on|ref|using|from|upi|txnid|utr|avl|bal|not\\s+you|a/c|account|kotak|hdfc|icici|sbi|axis|bank\\b|mahindra).*$", "")
                .replaceAll("[^A-Za-z0-9 &.'-]", " ")
                .replaceAll("\\b[lI]{2}\\b", " ")
                .replaceAll("\\s+", " ")
                .replaceAll("[.,;:\\-]+$", "")
                .trim();
        if (out.length() > 30) out = out.substring(0, 30).trim();
        return out;
    }

    public static String inferMethod(String text, String pkg, String source) {
        String p = (pkg == null ? "" : pkg).toLowerCase(Locale.ROOT);
        String t = (text == null ? "" : text).toLowerCase(Locale.ROOT);
        if (p.contains("nbu.paisa") || t.contains("google pay") || t.contains("gpay") || t.contains("okaxis") || t.contains("okhdfcbank") || t.contains("okicici") || t.contains("oksbi")) {
            return "GPay";
        }
        if (p.contains("phonepe") || t.contains("phonepe") || t.contains("@ybl") || t.contains("@ibl") || t.contains("@axl")) {
            return "PhonePe";
        }
        if (p.contains("paytm") || t.contains("paytm")) {
            return "Paytm";
        }
        if (p.contains("dreamplug") || Pattern.compile("\\bcred\\b").matcher(t).find()) {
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
