package uz.tutolmaysan.oyin;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** O'yin sahifasi ilova ichidagi fayllardan ochiladi, internet kerak emas. */
public class Oyin extends Activity {
    static final String UY = "https://appassets.androidplatform.net/";
    WebView w;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        och();
    }

    void och() {
        w = new WebView(this);
        w.setBackgroundColor(0xff26343b);
        w.setOverScrollMode(View.OVER_SCROLL_NEVER);
        w.setLongClickable(false);
        w.setHapticFeedbackEnabled(false);
        w.setOnLongClickListener(new View.OnLongClickListener() { @Override public boolean onLongClick(View v) { return true; } });
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        w.setWebViewClient(new Fayllar(this));
        setContentView(w, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        toliq();
        w.loadUrl(UY + "index.html");
    }

    void toliq() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) toliq(); }
    @Override protected void onPause() { super.onPause(); if (w != null) w.onPause(); }
    @Override protected void onResume() { super.onResume(); if (w != null) w.onResume(); toliq(); }
    @Override protected void onDestroy() { if (w != null) { w.destroy(); w = null; } super.onDestroy(); }

    /** Orqaga tugmasi: yugurayotganda pauza, menyuda ilovani yig'ib qo'yadi. */
    @Override public void onBackPressed() {
        if (w == null) { finish(); return; }
        w.evaluateJavascript("(function(){try{if(window.__game&&__game.st.mode==='run'){document.getElementById('bPause').click();return 1}}catch(e){}return 0})()",
            new ValueCallback<String>() { @Override public void onReceiveValue(String v) { if (!"1".equals(v)) moveTaskToBack(true); } });
    }

    static class Fayllar extends WebViewClient {
        final Oyin a;
        Fayllar(Oyin a) { this.a = a; }

        static String tur(String p) {
            if (p.endsWith(".html")) return "text/html";
            if (p.endsWith(".js")) return "text/javascript";
            if (p.endsWith(".json")) return "application/json";
            if (p.endsWith(".webp")) return "image/webp";
            if (p.endsWith(".woff2")) return "font/woff2";
            return "text/plain";
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            Map<String, String> h = new HashMap<String, String>();
            h.put("Cache-Control", "no-cache");
            String p = u.getPath();
            if (p == null || p.length() < 2) p = "/index.html";
            try {
                if (!"appassets.androidplatform.net".equals(u.getHost()) || p.contains("..")) throw new java.io.IOException();
                InputStream i = a.getAssets().open("w" + p);
                boolean matn = !p.endsWith(".webp") && !p.endsWith(".woff2");
                return new WebResourceResponse(tur(p), matn ? "utf-8" : null, 200, "OK", h, i);
            } catch (java.io.IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return !u.startsWith(UY); }

        /** Telefon xotirasi yetmay sahifa yopilsa: ilova yopilmaydi, o'yin yengil rejimda qayta ochiladi. */
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            if (a.w != v) return true;
            ((ViewGroup) v.getParent()).removeView(v);
            v.destroy();
            a.w = null;
            a.och();
            return true;
        }
    }
}
