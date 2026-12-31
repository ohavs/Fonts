package com.ohav.fonts

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationManager
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.addCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewClientCompat

/** One window that shows the page packed inside the app, and hands it the few things only a phone app can do. */
class MainActivity : ComponentActivity() {
    private lateinit var web: WebView
    private val updates by lazy { Updates(applicationContext) }
    private var insets = ""

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT))
        super.onCreate(savedInstanceState)
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG || BuildConfig.LAB)
        val assets = WebViewAssetLoader.Builder().addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this)).build()
        web = WebView(this).apply {
            setBackgroundColor(Color.BLACK)
            overScrollMode = WebView.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            settings.textZoom = 100
            webViewClient = object : WebViewClientCompat() {
                override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest) = assets.shouldInterceptRequest(request.url)
                // nothing but the packed page is ever opened here
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = request.url.host != HOST
                override fun onPageFinished(view: WebView, url: String) { sendInsets(); look() }
            }
            addJavascriptInterface(Bridge(this@MainActivity), "Android")
        }
        val box = FrameLayout(this).apply { setBackgroundColor(Color.BLACK); addView(web) }
        setContentView(box)
        ViewCompat.setOnApplyWindowInsetsListener(box) { v, i ->
            val bars = i.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val keys = i.getInsets(WindowInsetsCompat.Type.ime()).bottom
            v.setPadding(bars.left, 0, bars.right, keys)
            val d = resources.displayMetrics.density
            insets = "document.documentElement.style.setProperty('--st','${bars.top / d}px');document.documentElement.style.setProperty('--sb','${(if (keys > 0) 0 else bars.bottom) / d}px')"
            sendInsets()
            WindowInsetsCompat.CONSUMED
        }
        onBackPressedDispatcher.addCallback(this) {
            // the page closes its top layer; with nothing open the app steps aside
            web.evaluateJavascript("window.onBack?onBack():false") { if (it != "true") moveTaskToBack(true) }
        }
        if (savedInstanceState == null || web.restoreState(savedInstanceState) == null) web.loadUrl("https://$HOST/www/index.html")
    }

    private fun sendInsets() { if (insets.isNotEmpty()) web.evaluateJavascript(insets, null) }
    fun look(asked: Boolean = false) = updates.look(asked) { v ->
        val name = if (v == null) "null" else "'$v'"
        runOnUiThread { if (!isDestroyed) web.evaluateJavascript("window.onUpdate&&onUpdate($name,$asked)", null) }
    }

    // the notification that opens the new version needs a yes first; the update goes on either way
    private val notes = registerForActivityResult(ActivityResultContracts.RequestPermission()) { updates.install(this) }
    fun install() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) notes.launch(Manifest.permission.POST_NOTIFICATIONS)
        else updates.install(this)
    }

    override fun onStart() { super.onStart(); getSystemService(NotificationManager::class.java).cancelAll(); look() }
    override fun onSaveInstanceState(out: Bundle) { super.onSaveInstanceState(out); web.saveState(out) }
    override fun onDestroy() { web.destroy(); super.onDestroy() }

    companion object { private const val HOST = WebViewAssetLoader.DEFAULT_DOMAIN }
}
