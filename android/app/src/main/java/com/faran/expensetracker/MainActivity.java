package com.faran.expensetracker;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ComponentName;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.RecognizerIntent;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity {
    private static final int REQ_FILE_CHOOSER = 1001;
    private static final int REQ_AUDIO = 1002;
    private static final int REQ_SMS = 1003;
    private static final int REQ_NOTIF = 1004;
    private static final int REQ_VOICE = 1005;

    private WebView webView;
    private FrameLayout root;
    private ValueCallback<Uri[]> filePathCallback;
    private PermissionRequest pendingWebPermission;
    private TextRecognizer textRecognizer;
    private boolean pageLoaded = false;

    private final BroadcastReceiver capturedReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            flushCapturedQueueToJs();
        }
    };

    @SuppressLint({ "SetJavaScriptEnabled", "AddJavascriptInterface" })
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        textRecognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#09090B"));

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#09090B"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setUseWideViewPort(false);
        s.setLoadWithOverviewMode(false);
        s.setTextZoom(100);

        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                pageLoaded = true;
                flushCapturedQueueToJs();
                notifyAutoCaptureStatusToJs();
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme();
                if ("file".equals(scheme) || "about".equals(scheme) || "data".equals(scheme)) {
                    return false;
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (Exception ignored) {
                }
                return true;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                try {
                    startActivityForResult(params.createIntent(), REQ_FILE_CHOOSER);
                } catch (Exception e) {
                    filePathCallback = null;
                    Toast.makeText(MainActivity.this, "Cannot open file picker", Toast.LENGTH_SHORT).show();
                    return false;
                }
                return true;
            }

            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> {
                    String[] resources = request.getResources();
                    boolean wantsAudio = false;
                    for (String r : resources) {
                        if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) {
                            wantsAudio = true;
                        }
                    }
                    if (wantsAudio && checkSelfPermission(
                            Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                        pendingWebPermission = request;
                        requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, REQ_AUDIO);
                    } else {
                        request.grant(resources);
                    }
                });
            }
        });

        root.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT));

        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                android.graphics.Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            } else {
                v.setPadding(
                        insets.getSystemWindowInsetLeft(),
                        insets.getSystemWindowInsetTop(),
                        insets.getSystemWindowInsetRight(),
                        insets.getSystemWindowInsetBottom());
            }
            return insets;
        });

        setContentView(root);
        applySystemBars(true);

        IntentFilter filter = new IntentFilter(CaptureStore.ACTION_CAPTURED);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(capturedReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
        } else {
            registerReceiver(capturedReceiver, filter);
        }

        webView.loadUrl("file:///android_asset/www/index.html");
        ReminderReceiver.ensureChannels(this);
        NotificationScheduler.scheduleAll(this);
        handleIncomingShareIntent(getIntent());
        checkWidgetOpenIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIncomingShareIntent(intent);
        checkWidgetOpenIntent(intent);
    }

    private void checkWidgetOpenIntent(Intent intent) {
        if (intent != null && intent.getBooleanExtra("open_calendar", false)) {
            intent.removeExtra("open_calendar");
            webView.postDelayed(() -> {
                if (webView != null && pageLoaded) {
                    webView.evaluateJavascript("window.__openCalendarSheet && window.__openCalendarSheet()", null);
                }
            }, 350);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (pageLoaded) {
            flushCapturedQueueToJs();
            notifyAutoCaptureStatusToJs();
        }
    }

    private void handleIncomingShareIntent(Intent intent) {
        if (intent == null)
            return;
        String action = intent.getAction();
        String type = intent.getType();
        if (type == null || !type.startsWith("image/"))
            return;

        List<Uri> uris = new ArrayList<>();
        if (Intent.ACTION_SEND.equals(action)) {
            Uri uri = getParcelableUri(intent, Intent.EXTRA_STREAM);
            if (uri != null)
                uris.add(uri);
        } else if (Intent.ACTION_SEND_MULTIPLE.equals(action)) {
            ArrayList<Uri> list = getParcelableUriList(intent, Intent.EXTRA_STREAM);
            if (list != null)
                uris.addAll(list);
        }
        if (uris.isEmpty())
            return;

        Toast.makeText(this, "Scanning payment screenshot...", Toast.LENGTH_SHORT).show();
        for (Uri uri : uris) {
            processScreenshotUri(uri);
        }
        // Prevent re-processing on rotation / recreate
        intent.setAction(Intent.ACTION_MAIN);
    }

    @SuppressWarnings("deprecation")
    private Uri getParcelableUri(Intent intent, String key) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return intent.getParcelableExtra(key, Uri.class);
        }
        return intent.getParcelableExtra(key);
    }

    @SuppressWarnings("deprecation")
    private ArrayList<Uri> getParcelableUriList(Intent intent, String key) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return intent.getParcelableArrayListExtra(key, Uri.class);
        }
        return intent.getParcelableArrayListExtra(key);
    }

    private void processScreenshotUri(Uri uri) {
        try {
            InputImage image = InputImage.fromFilePath(this, uri);
            textRecognizer.process(image)
                    .addOnSuccessListener(visionText -> {
                        String ocrText = visionText.getText();
                        JSONObject parsed = PaymentParser.parseScreenshotText(ocrText);
                        if (parsed != null) {
                            CaptureStore.enqueue(this, parsed, true);
                            String msg = "Auto-added " + parsed.optString("type")
                                    + ": " + parsed.optDouble("amount")
                                    + " (" + parsed.optString("title") + ")";
                            Toast.makeText(this, msg, Toast.LENGTH_LONG).show();
                            flushCapturedQueueToJs();
                        } else {
                            // Open SMS/text parser sheet with OCR text so user can adjust manually
                            String escaped = JSONObject.quote(ocrText == null ? "" : ocrText);
                            runOnUiThread(() -> {
                                if (webView != null && pageLoaded) {
                                    webView.evaluateJavascript(
                                            "window.__onScreenshotUnparsed && window.__onScreenshotUnparsed(" + escaped
                                                    + ")",
                                            null);
                                }
                            });
                            Toast.makeText(this, "Could not auto-detect amount — check text in app", Toast.LENGTH_LONG)
                                    .show();
                        }
                    })
                    .addOnFailureListener(e -> Toast
                            .makeText(this, "Screenshot scan failed: " + e.getMessage(), Toast.LENGTH_LONG).show());
        } catch (Exception e) {
            Toast.makeText(this, "Cannot read screenshot image", Toast.LENGTH_SHORT).show();
        }
    }

    private void flushCapturedQueueToJs() {
        if (!pageLoaded || webView == null)
            return;
        String json = CaptureStore.drainQueueJson(this);
        if (json == null || "[]".equals(json))
            return;
        String quoted = JSONObject.quote(json);
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(
                        "window.__onNativeCaptured && window.__onNativeCaptured(" + quoted + ")",
                        null);
            }
        });
    }

    private void notifyAutoCaptureStatusToJs() {
        if (!pageLoaded || webView == null)
            return;
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(
                        "window.__refreshNativeStatus && window.__refreshNativeStatus()",
                        null);
            }
        });
    }

    private boolean isSmsPermissionGranted() {
        return checkSelfPermission(Manifest.permission.RECEIVE_SMS) == PackageManager.PERMISSION_GRANTED;
    }

    private boolean isNotificationAccessGranted() {
        String flat = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
        if (flat == null || flat.isEmpty())
            return false;
        ComponentName cn = new ComponentName(this, UpiNotificationListener.class);
        return flat.contains(cn.flattenToString()) || flat.contains(getPackageName());
    }

    @SuppressWarnings("deprecation")
    private void applySystemBars(boolean isDark) {
        int bgColor = Color.parseColor(isDark ? "#09090B" : "#F4F4F5");
        root.setBackgroundColor(bgColor);
        webView.setBackgroundColor(bgColor);
        Window window = getWindow();
        window.setStatusBarColor(bgColor);
        window.setNavigationBarColor(bgColor);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController ctrl = window.getInsetsController();
            if (ctrl != null) {
                int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                ctrl.setSystemBarsAppearance(isDark ? 0 : mask, mask);
            }
        } else {
            View decor = window.getDecorView();
            int flags = decor.getSystemUiVisibility();
            if (isDark) {
                flags &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            } else {
                flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            }
            decor.setSystemUiVisibility(flags);
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE_CHOOSER) {
            if (filePathCallback != null) {
                Uri[] results = null;
                if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                    results = new Uri[] { data.getData() };
                }
                filePathCallback.onReceiveValue(results);
                filePathCallback = null;
            }
            return;
        }
        if (requestCode == REQ_VOICE && resultCode == RESULT_OK && data != null) {
            ArrayList<String> matches = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (matches != null && !matches.isEmpty()) {
                String text = JSONObject.quote(matches.get(0));
                runOnUiThread(() -> {
                    if (webView != null) {
                        webView.evaluateJavascript(
                                "window.__onNativeVoiceResult && window.__onNativeVoiceResult(" + text + ")", null);
                    }
                });
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        if (requestCode == REQ_AUDIO && pendingWebPermission != null) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                pendingWebPermission.grant(pendingWebPermission.getResources());
            } else {
                pendingWebPermission.deny();
            }
            pendingWebPermission = null;
            return;
        }
        if (requestCode == REQ_SMS) {
            boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
            Toast.makeText(this,
                    granted ? "SMS auto-capture enabled" : "SMS permission denied",
                    Toast.LENGTH_SHORT).show();
            notifyAutoCaptureStatusToJs();
            return;
        }
        if (requestCode == REQ_NOTIF) {
            boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
            if (granted)
                NotificationScheduler.scheduleAll(this);
            Toast.makeText(this,
                    granted ? "4x daily & EMI reminders enabled" : "Notification permission denied",
                    Toast.LENGTH_SHORT).show();
            notifyAutoCaptureStatusToJs();
            return;
        }
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript(
                    "window.__handleBackButton ? window.__handleBackButton() : false",
                    value -> {
                        if (!"true".equals(value)) {
                            MainActivity.super.onBackPressed();
                        }
                    });
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        try {
            unregisterReceiver(capturedReceiver);
        } catch (Exception ignored) {
        }
        if (textRecognizer != null) {
            textRecognizer.close();
            textRecognizer = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    public class AndroidBridge {
        @JavascriptInterface
        public void setTheme(boolean isDark) {
            runOnUiThread(() -> applySystemBars(isDark));
        }

        @JavascriptInterface
        public void copyText(String text) {
            runOnUiThread(() -> {
                ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                if (cm != null) {
                    cm.setPrimaryClip(ClipData.newPlainText("Hisaab", text));
                }
            });
        }

        @JavascriptInterface
        public void saveFile(String fileName, String content, String mimeType) {
            runOnUiThread(() -> {
                try {
                    byte[] bytes = content.getBytes(StandardCharsets.UTF_8);
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        ContentValues values = new ContentValues();
                        values.put(MediaStore.Downloads.DISPLAY_NAME, fileName);
                        values.put(MediaStore.Downloads.MIME_TYPE, mimeType);
                        values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                        Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                        if (uri != null) {
                            try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                                if (os != null)
                                    os.write(bytes);
                            }
                            Toast.makeText(MainActivity.this, "Saved to Downloads: " + fileName, Toast.LENGTH_LONG)
                                    .show();
                            return;
                        }
                    }
                    File out = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), fileName);
                    try (FileOutputStream fos = new FileOutputStream(out)) {
                        fos.write(bytes);
                    }
                    Toast.makeText(MainActivity.this, "Saved: " + out.getName(), Toast.LENGTH_LONG).show();
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Export failed: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                }
            });
        }

        private boolean isNotifPermissionGranted() {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU)
                return true;
            return checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
        }

        @JavascriptInterface
        public String getCaptureStatus() {
            try {
                JSONObject o = new JSONObject();
                o.put("smsGranted", isSmsPermissionGranted());
                o.put("smsEnabled", CaptureStore.isSmsEnabled(MainActivity.this));
                o.put("upiGranted", isNotificationAccessGranted());
                o.put("upiEnabled", CaptureStore.isUpiEnabled(MainActivity.this));
                o.put("notifGranted", isNotifPermissionGranted());
                o.put("notifEnabled", CaptureStore.isNotifEnabled(MainActivity.this));
                o.put("totalCaptured", CaptureStore.getTotalCaptured(MainActivity.this));
                return o.toString();
            } catch (Exception e) {
                return "{}";
            }
        }

        @JavascriptInterface
        public void requestNotifPermission() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, REQ_NOTIF);
                } else {
                    NotificationScheduler.scheduleAll(MainActivity.this);
                    Toast.makeText(MainActivity.this, "Reminders enabled", Toast.LENGTH_SHORT).show();
                    notifyAutoCaptureStatusToJs();
                }
            });
        }

        @JavascriptInterface
        public void setNotifEnabled(boolean enabled) {
            CaptureStore.setNotifEnabled(MainActivity.this, enabled);
            NotificationScheduler.scheduleAll(MainActivity.this);
        }

        @JavascriptInterface
        public void sendTestNotification() {
            Intent i = new Intent(MainActivity.this, ReminderReceiver.class);
            i.putExtra("is_test", true);
            sendBroadcast(i);
        }

        @JavascriptInterface
        public void syncEmisData(String json) {
            CaptureStore.saveEmisJson(MainActivity.this, json);
            NotificationScheduler.scheduleAll(MainActivity.this);
        }

        @JavascriptInterface
        public void syncPlanningData(String goalsJson, String lentJson) {
            CaptureStore.saveGoalsJson(MainActivity.this, goalsJson);
            CaptureStore.saveLentJson(MainActivity.this, lentJson);
        }

        @JavascriptInterface
        public void syncCalendarWidget(String json) {
            CaptureStore.saveCalendarWidgetJson(MainActivity.this, json);
            CalendarWidgetProvider.updateAll(MainActivity.this);
        }

        @JavascriptInterface
        public void startVoiceInput() {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                    intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                    intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-IN");
                    intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "Say e.g. 250 Swiggy GPay or 1200 petrol");
                    startActivityForResult(intent, REQ_VOICE);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Voice recognizer unavailable — type instead", Toast.LENGTH_SHORT)
                            .show();
                }
            });
        }

        @JavascriptInterface
        public void requestSmsPermission() {
            runOnUiThread(() -> requestPermissions(
                    new String[] { Manifest.permission.RECEIVE_SMS, Manifest.permission.READ_SMS },
                    REQ_SMS));
        }

        @JavascriptInterface
        public void openNotificationAccessSettings() {
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Open Settings > Notification access", Toast.LENGTH_LONG).show();
                }
            });
        }

        @JavascriptInterface
        public void setSmsEnabled(boolean enabled) {
            CaptureStore.setSmsEnabled(MainActivity.this, enabled);
        }

        @JavascriptInterface
        public void setUpiEnabled(boolean enabled) {
            CaptureStore.setUpiEnabled(MainActivity.this, enabled);
        }

        @JavascriptInterface
        public String drainCapturedQueue() {
            return CaptureStore.drainQueueJson(MainActivity.this);
        }
    }
}
