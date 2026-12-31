package com.ohav.fonts

import android.app.Activity
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.widget.Toast
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

/** The app updates itself from the latest GitHub release of its repository (tag v1.0.<versionCode>). */
class Updates(private val context: Context) {
    private val work = Executors.newSingleThreadExecutor()
    private var looked = 0L
    @Volatile private var apk: String? = null
    @Volatile private var busy = false

    private fun open(url: String, accept: String) = (URL(url).openConnection() as HttpURLConnection).apply {
        setRequestProperty("Accept", accept)
        setRequestProperty("User-Agent", "Fonts/${BuildConfig.VERSION_NAME}")
        connectTimeout = 15_000
        readTimeout = 30_000
    }

    /** Asks at most once an hour, or right away when a person [asked]. [found]: a newer version, "" when this is the newest, null when there was no answer. */
    fun look(asked: Boolean, found: (String?) -> Unit) {
        val now = SystemClock.elapsedRealtime()
        if (!asked && looked != 0L && now - looked < 3_600_000) return
        looked = now
        work.execute {
            runCatching {
                val answer = open("${BuildConfig.API}/repos/${BuildConfig.REPO}/releases/latest", "application/vnd.github+json")
                if (answer.responseCode == 404) return@execute found("") // nothing was released yet
                val json = JSONObject(answer.inputStream.bufferedReader().readText())
                val tag = json.getString("tag_name").removePrefix("v")
                if ((tag.substringAfterLast('.').toIntOrNull() ?: 0) <= BuildConfig.VERSION_CODE || !tag.matches(Regex("[0-9.]+"))) return@execute found("")
                val files = json.getJSONArray("assets")
                apk = (0 until files.length()).map { files.getJSONObject(it) }.first { it.getString("name").endsWith(".apk") }.getString("browser_download_url")
                found(tag)
            }.onFailure { looked = 0; found(null) }
        }
    }

    fun install(activity: Activity) {
        val url = apk ?: return
        if (!context.packageManager.canRequestPackageInstalls()) {
            say("אשרו לאפליקציה להתקין עדכונים, ואז לחצו שוב")
            looked = 0
            activity.runOnUiThread { activity.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${context.packageName}"))) }
            return
        }
        if (busy) return
        busy = true
        say("מוריד את הגרסה החדשה")
        work.execute {
            runCatching {
                val file = File(context.cacheDir, "update.apk")
                open(url, "application/octet-stream").inputStream.use { i -> file.outputStream().use { i.copyTo(it) } }
                val installer = context.packageManager.packageInstaller
                val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL).apply {
                    setAppPackageName(context.packageName)
                    if (Build.VERSION.SDK_INT >= 31) setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
                }
                val id = installer.createSession(params)
                installer.openSession(id).use { s ->
                    s.openWrite("base.apk", 0, file.length()).use { out -> file.inputStream().use { it.copyTo(out) }; s.fsync(out) }
                    val flags = PendingIntent.FLAG_UPDATE_CURRENT or if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0
                    s.commit(PendingIntent.getBroadcast(context, id, Intent(context, InstallResult::class.java), flags).intentSender)
                }
            }.onFailure { say("העדכון לא ירד. בדקו את הרשת ונסו שוב") }
            busy = false
        }
    }

    private fun say(text: String) = Handler(Looper.getMainLooper()).post { Toast.makeText(context, text, Toast.LENGTH_LONG).show() }
}

/** An update closes the app without a way back in, so the new version leaves a notification that opens it. */
class Updated : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_MY_PACKAGE_REPLACED) return
        val notes = context.getSystemService(NotificationManager::class.java)
        if (!notes.areNotificationsEnabled()) return
        val open = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return
        notes.createNotificationChannel(NotificationChannel("updates", "עדכונים", NotificationManager.IMPORTANCE_DEFAULT))
        notes.notify(1, Notification.Builder(context, "updates").setSmallIcon(R.drawable.ic_note)
            .setContentTitle("גרסה ${BuildConfig.VERSION_NAME} מוכנה").setContentText("לחיצה פותחת את האפליקציה")
            .setContentIntent(PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE)).setAutoCancel(true).build())
    }
}

class InstallResult : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                @Suppress("DEPRECATION")
                val ask = intent.getParcelableExtra<Intent>(Intent.EXTRA_INTENT) ?: return
                context.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            }
            PackageInstaller.STATUS_SUCCESS -> Unit
            else -> Toast.makeText(context, intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE) ?: "ההתקנה נכשלה", Toast.LENGTH_LONG).show()
        }
    }
}
