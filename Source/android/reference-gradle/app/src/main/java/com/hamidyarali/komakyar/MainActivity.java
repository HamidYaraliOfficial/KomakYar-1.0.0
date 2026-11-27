package com.hamidyarali.komakyar;

import android.app.Activity;
import android.content.Intent;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintManager;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.util.HashMap;

/**
 * Readable equivalent of the hand-written smali in android/apktool-shell (that smali is what ships in the APK).
 * Single Activity, no permissions. Web assets are served from assets/www on https://appassets.androidplatform.net/.
 */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0B1B3A);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new Client());
        web.addJavascriptInterface(new Bridge(), "KYBridge");
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
    }

    /** Back is decided by the web app: window.__ic.back() returns 'exit' | 'menu' | 'busy' | 'game'. Only 'exit'/null closes. */
    @Override
    public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("(function(){try{return window.__ic?window.__ic.back():'exit'}catch(e){return 'exit'}})()", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) {
                if (v == null || v.contains("exit") || v.equals("null")) finish();
            }
        });
    }

    @Override
    protected void onPause() {
        if (web != null) web.evaluateJavascript("try{window.__ic&&window.__ic.bg&&window.__ic.bg()}catch(e){}", null);
        super.onPause();
    }

    /** Runs on the UI thread. */
    void ky(int op, String arg) {
        try {
            switch (op) {
                case 1: startActivity(new Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", arg, null))); break; // opens the dialer only
                case 2: { Intent i = new Intent(Intent.ACTION_SEND); i.setType("text/plain"); i.putExtra(Intent.EXTRA_TEXT, arg); startActivity(Intent.createChooser(i, null)); break; }
                case 3: ((PrintManager) getSystemService(PRINT_SERVICE)).print(arg, web.createPrintDocumentAdapter(arg), null); break;
                case 4: { Window w = getWindow(); if ("true".equals(arg)) w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else w.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); break; }
                case 5: finish(); break;
                default: break;
            }
        } catch (Throwable t) { /* never crash the UI because of an intent */ }
    }

    private class Bridge {
        private void post(final int op, final String arg) {
            runOnUiThread(new Runnable() { @Override public void run() { ky(op, arg); } });
        }
        @JavascriptInterface public void dial(String n) { post(1, n); }
        @JavascriptInterface public void share(String t) { post(2, t); }
        @JavascriptInterface public void print(String n) { post(3, n); }
        @JavascriptInterface public void keepOn(boolean on) { post(4, String.valueOf(on)); }
        @JavascriptInterface public void exit() { post(5, null); }
        /** Camera flash via CameraManager.setTorchMode (no CAMERA permission needed). Returns false when unavailable. */
        @JavascriptInterface public boolean torch(boolean on) {
            try {
                CameraManager cm = (CameraManager) getSystemService(CAMERA_SERVICE);
                for (String id : cm.getCameraIdList()) {
                    Boolean f = cm.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_AVAILABLE);
                    if (f != null && f) { cm.setTorchMode(id, on); return true; }
                }
            } catch (Throwable t) { /* fall through */ }
            return false;
        }
    }

    private class Client extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }

        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return err(403, "Forbidden");
            String p = u.getPath();
            if (p == null || p.equals("/")) p = "/index.html";
            if (p.contains("..")) return err(400, "Bad Request");
            try { return new WebResourceResponse(mime(p), "UTF-8", getAssets().open("www" + p)); }
            catch (Throwable t) { return err(404, "Not Found"); }
        }

        private WebResourceResponse err(int code, String reason) {
            return new WebResourceResponse("text/plain", "UTF-8", code, reason, new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
        }

        private String mime(String p) {
            if (p.endsWith(".html")) return "text/html";
            if (p.endsWith(".js")) return "application/javascript";
            if (p.endsWith(".css")) return "text/css";
            if (p.endsWith(".json")) return "application/json";
            if (p.endsWith(".svg")) return "image/svg+xml";
            if (p.endsWith(".png")) return "image/png";
            if (p.endsWith(".woff2")) return "font/woff2";
            if (p.endsWith(".ico")) return "image/x-icon";
            if (p.endsWith(".txt")) return "text/plain";
            if (p.endsWith(".webmanifest")) return "application/manifest+json";
            return "application/octet-stream";
        }
    }
}
