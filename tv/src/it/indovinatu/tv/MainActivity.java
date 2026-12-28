package it.indovinatu.tv;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.UiModeManager;
import android.content.Context;
import android.content.DialogInterface;
import android.content.res.Configuration;
import android.os.Bundle;
import android.text.InputFilter;
import android.text.InputType;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.EditText;
import android.widget.TextView;
import org.json.JSONObject;

/** Mostra il gioco (contenuto nell'app stessa) a tutto schermo e lo collega al telecomando. */
public class MainActivity extends Activity {
    private WebView web;

    @Override protected void onCreate(Bundle stato) {
        super.onCreate(stato);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(0xFF8ED4F2);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Ponte(), "IndovinaTV");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
        web.requestFocus();
        schermoIntero();
    }

    @SuppressWarnings("deprecation")
    private void schermoIntero() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean attivo) {
        super.onWindowFocusChanged(attivo);
        if (attivo) schermoIntero();
    }

    /** Il tasto OK del telecomando vale Invio; Indietro lo gestisce prima il gioco. */
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode();
        if (k == KeyEvent.KEYCODE_BACK) {
            if (e.getAction() == KeyEvent.ACTION_UP && !e.isCanceled()) indietro();
            return true;
        }
        if (k == KeyEvent.KEYCODE_DPAD_CENTER || k == KeyEvent.KEYCODE_BUTTON_A) {
            return super.dispatchKeyEvent(new KeyEvent(e.getDownTime(), e.getEventTime(), e.getAction(),
                KeyEvent.KEYCODE_ENTER, e.getRepeatCount()));
        }
        return super.dispatchKeyEvent(e);
    }

    private void indietro() {
        web.evaluateJavascript("window.tastoIndietro?window.tastoIndietro():false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String r) { if (!"true".equals(r)) finish(); }
        });
    }

    private void nome(final int squadra, String attuale) {
        final EditText campo = new EditText(this);
        campo.setSingleLine(true);
        campo.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_WORDS);
        campo.setImeOptions(EditorInfo.IME_ACTION_DONE | EditorInfo.IME_FLAG_NO_EXTRACT_UI);
        campo.setFilters(new InputFilter[] { new InputFilter.LengthFilter(16) });
        campo.setText(attuale);
        campo.selectAll();
        final AlertDialog d = new AlertDialog.Builder(this).setTitle("Nome della squadra " + (squadra + 1)).setView(campo)
            .setPositiveButton("OK", new DialogInterface.OnClickListener() {
                @Override public void onClick(DialogInterface x, int w) { invia(squadra, campo); }
            }).setNegativeButton("Annulla", null).create();
        campo.setOnEditorActionListener(new TextView.OnEditorActionListener() {
            @Override public boolean onEditorAction(TextView v, int azione, KeyEvent e) {
                if (azione != EditorInfo.IME_ACTION_DONE) return false;
                invia(squadra, campo); d.dismiss(); return true;
            }
        });
        d.setOnDismissListener(new DialogInterface.OnDismissListener() {
            @Override public void onDismiss(DialogInterface x) { web.requestFocus(); }
        });
        d.show();
        campo.requestFocus();
        campo.postDelayed(new Runnable() {
            @Override public void run() {
                ((InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE)).showSoftInput(campo, 0);
            }
        }, 200);
    }

    private void invia(int squadra, EditText campo) {
        web.evaluateJavascript("nomeDaTv(" + squadra + "," + JSONObject.quote(campo.getText().toString()) + ")", null);
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    private class Ponte {
        @JavascriptInterface public boolean isTv() {
            UiModeManager m = (UiModeManager) getSystemService(Context.UI_MODE_SERVICE);
            return m.getCurrentModeType() == Configuration.UI_MODE_TYPE_TELEVISION;
        }
        @JavascriptInterface public void chiediNome(final int squadra, final String attuale) {
            runOnUiThread(new Runnable() { @Override public void run() { nome(squadra, attuale); } });
        }
    }
}
