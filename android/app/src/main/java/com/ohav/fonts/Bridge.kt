package com.ohav.fonts

import android.content.ContentValues
import android.content.Intent
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.view.HapticFeedbackConstants
import android.webkit.JavascriptInterface
import androidx.core.content.FileProvider
import java.io.File

/** What the page may ask of the phone. */
class Bridge(private val activity: MainActivity) {
    private fun clean(name: String) = name.replace(Regex("[^A-Za-z0-9._-]"), "").trimStart('.').ifEmpty { "font.ttf" }

    /** Puts a finished file in Downloads/Fonts. Returns where it went, or nothing when it failed. */
    @JavascriptInterface
    fun save(name: String, mime: String, data: String): String = runCatching {
        val files = activity.contentResolver
        val row = ContentValues().apply {
            put(MediaStore.Downloads.DISPLAY_NAME, clean(name))
            put(MediaStore.Downloads.MIME_TYPE, mime)
            put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Fonts")
            put(MediaStore.Downloads.IS_PENDING, 1)
        }
        val uri = files.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, row)!!
        try {
            files.openOutputStream(uri)!!.use { it.write(Base64.decode(data, Base64.DEFAULT)) }
        } catch (e: Exception) {
            files.delete(uri, null, null)
            throw e
        }
        files.update(uri, ContentValues().apply { put(MediaStore.Downloads.IS_PENDING, 0) }, null, null)
        uri.toString()
    }.getOrDefault("")

    @JavascriptInterface
    fun share(name: String, mime: String, data: String) {
        val file = File(activity.cacheDir, "share").apply { deleteRecursively(); mkdirs() }.resolve(clean(name))
        file.writeBytes(Base64.decode(data, Base64.DEFAULT))
        val uri = FileProvider.getUriForFile(activity, activity.packageName + ".files", file)
        val send = Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        send.clipData = android.content.ClipData.newRawUri(null, uri)
        activity.runOnUiThread { activity.startActivity(Intent.createChooser(send, null)) }
    }

    @JavascriptInterface
    fun tick() { activity.runOnUiThread { activity.window.decorView.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK) } }

    @JavascriptInterface
    fun version(): String = BuildConfig.VERSION_NAME

    @JavascriptInterface
    fun check() { activity.runOnUiThread { activity.look(true) } }

    @JavascriptInterface
    fun install() { activity.runOnUiThread { activity.install() } }
}
