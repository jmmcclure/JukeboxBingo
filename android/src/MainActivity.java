package com.jmmcclure.jukeboxbingo;

import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Full-screen, remote-only shell around the live caller app. */
public class MainActivity extends Activity {
    private static final String HOME = "https://jmmcclure.github.io/JukeboxBingo/";
    private static final String OFFLINE =
        "<body style='background:#140a1e;color:#fff;font:28px sans-serif;display:grid;place-content:center;height:100vh;margin:0;text-align:center'>"
        + "<h1>Can't reach Jukebox Bingo</h1><p>Check the Shield's internet connection, then press OK to try again.</p></body>";

    private WebView web;
    private boolean offline;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // Debug builds only: lets tools/pair_tv.py hand over the Spotify sign-in through adb.
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);

        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(20, 10, 30));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUseWideViewPort(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                // Spotify's player needs protected playback; nothing else is granted.
                boolean ours = HOME.startsWith(request.getOrigin().toString()) || "sdk.scdn.co".equals(request.getOrigin().getHost());
                for (String r : request.getResources()) {
                    if (ours && PermissionRequest.RESOURCE_PROTECTED_MEDIA_ID.equals(r)) {
                        request.grant(new String[] {r});
                        return;
                    }
                }
                request.deny();
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (!request.isForMainFrame()) return;
                offline = true;
                view.loadDataWithBaseURL(null, OFFLINE, "text/html", "utf-8", null);
            }
        });
        setContentView(web);
        web.requestFocus();
        web.loadUrl(HOME);
    }

    private void retry() {
        offline = false;
        web.loadUrl(HOME);
    }

    @Override
    protected void onStart() {
        super.onStart();
        // Apps started while the Shield sleeps have no network; recover once it wakes.
        if (offline) retry();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        int key = e.getKeyCode();
        boolean ok = key == KeyEvent.KEYCODE_DPAD_CENTER || key == KeyEvent.KEYCODE_ENTER || key == KeyEvent.KEYCODE_NUMPAD_ENTER;
        if (ok && offline) {
            if (e.getAction() == KeyEvent.ACTION_UP) retry();
            return true;
        }
        // Holding OK must not call several songs.
        if (ok && e.getRepeatCount() > 0) return true;
        if (key == KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE || key == KeyEvent.KEYCODE_MEDIA_NEXT || key == KeyEvent.KEYCODE_MEDIA_PREVIOUS) {
            if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) {
                String name = key == KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE ? "MediaPlayPause" : key == KeyEvent.KEYCODE_MEDIA_NEXT ? "MediaTrackNext" : "MediaTrackPrevious";
                web.evaluateJavascript("document.dispatchEvent(new KeyboardEvent('keydown',{key:'" + name + "'}))", null);
            }
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    @Override
    public void onBackPressed() {
        String url = web.getUrl();
        if (url == null || !url.startsWith(HOME)) {
            if (web.canGoBack() && !offline) web.goBack();
            else finish();
            return;
        }
        // The app reports false on its home screen, where Back should leave.
        web.evaluateJavascript("!!(window.jukeboxBack && window.jukeboxBack())", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (!isFinishing()) web.evaluateJavascript("window.jukeboxStop && window.jukeboxStop()", null);
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
