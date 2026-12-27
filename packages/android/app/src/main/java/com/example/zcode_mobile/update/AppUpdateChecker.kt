package com.example.zcode_mobile.update

import android.content.Context
import com.example.zcode_mobile.BuildConfig
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URI
import java.net.URL

data class AndroidReleaseInfo(
    val version: String,
    val fileName: String,
    val downloadUrl: String,
    val sizeBytes: Long,
    val sha256: String,
)

object AppUpdateChecker {
    private const val PREFS_NAME = "prx_code_update_prefs"
    private const val KEY_SKIPPED_VERSION = "skipped_version"
    private const val CONNECT_TIMEOUT_MS = 8_000
    private const val READ_TIMEOUT_MS = 10_000
    private const val MAX_MANIFEST_BYTES = 128 * 1024
    private val ALLOWED_HOSTS = setOf("api.vibeprx.com", "app.vibeprx.com", "vibeprx.com")

    fun getSkippedVersion(context: Context): String? {
        return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getString(KEY_SKIPPED_VERSION, null)
            ?.takeIf { it.isNotBlank() }
    }

    fun setSkippedVersion(context: Context, version: String?) {
        val editor = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
        if (version.isNullOrBlank()) {
            editor.remove(KEY_SKIPPED_VERSION)
        } else {
            editor.putString(KEY_SKIPPED_VERSION, version.trim())
        }
        editor.apply()
    }

    fun fetchLatestRelease(ignoreSkipped: Boolean, context: Context): AndroidReleaseInfo? {
        val info = requestManifest() ?: return null
        if (compareSemver(info.version, BuildConfig.VERSION_NAME) <= 0) {
            return null
        }
        if (!ignoreSkipped && getSkippedVersion(context) == info.version) {
            return null
        }
        return info
    }

    private fun requestManifest(): AndroidReleaseInfo? {
        val endpoint = URL(BuildConfig.RELEASES_MANIFEST_URL)
        val conn = (endpoint.openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = CONNECT_TIMEOUT_MS
            readTimeout = READ_TIMEOUT_MS
            instanceFollowRedirects = false
            setRequestProperty("Accept", "application/json")
            setRequestProperty("Cache-Control", "no-cache")
        }
        return try {
            if (conn.responseCode !in 200..299) {
                return null
            }
            val raw = conn.inputStream.use { stream ->
                val buffer = ByteArray(MAX_MANIFEST_BYTES + 1)
                var total = 0
                while (total < buffer.size) {
                    val read = stream.read(buffer, total, buffer.size - total)
                    if (read <= 0) break
                    total += read
                }
                if (total > MAX_MANIFEST_BYTES) return null
                String(buffer, 0, total, Charsets.UTF_8)
            }
            parseAndroidRelease(raw)
        } finally {
            conn.disconnect()
        }
    }

    internal fun parseAndroidRelease(rawJson: String): AndroidReleaseInfo? {
        val root = runCatching { JSONObject(rawJson) }.getOrNull() ?: return null
        val android = root.optJSONObject("channels")?.optJSONObject("android") ?: return null
        if (!android.optBoolean("available", false)) return null
        val latest = android.optJSONObject("latest") ?: return null

        val version = latest.optString("version", "").trim()
        val fileName = latest.optString("name", "").trim()
        val url = latest.optString("url", "").trim()
        val sizeBytes = latest.optLong("size", 0L)
        val sha256 = latest.optString("sha256", "").trim().uppercase()

        if (version.isEmpty() || !isSafeApkFileName(fileName) || !isAllowedDownloadUrl(url)) {
            return null
        }
        if (sha256.length != 64 || !sha256.all { it in '0'..'9' || it in 'A'..'F' }) {
            return null
        }
        if (sizeBytes <= 0L || sizeBytes > AppUpdateInstaller.MAX_APK_BYTES) {
            return null
        }
        return AndroidReleaseInfo(
            version = version,
            fileName = fileName,
            downloadUrl = url,
            sizeBytes = sizeBytes,
            sha256 = sha256,
        )
    }

    internal fun isSafeApkFileName(name: String): Boolean {
        return name.endsWith(".apk", ignoreCase = true) &&
            !name.contains("..") &&
            !name.contains('/') &&
            !name.contains('\\') &&
            name.length <= 128
    }

    internal fun isAllowedDownloadUrl(rawUrl: String): Boolean {
        val uri = runCatching { URI(rawUrl) }.getOrNull() ?: return false
        val host = uri.host?.lowercase() ?: return false
        val path = uri.rawPath ?: return false
        return uri.scheme.equals("https", ignoreCase = true) &&
            host in ALLOWED_HOSTS &&
            path.startsWith("/releases/android/")
    }

    internal fun compareSemver(a: String, b: String): Int {
        val parsedA = parseVersionParts(a) ?: return 0
        val parsedB = parseVersionParts(b) ?: return 0
        for (i in 0 until 3) {
            val diff = parsedA[i].compareTo(parsedB[i])
            if (diff != 0) return diff
        }
        return 0
    }

    private fun parseVersionParts(raw: String): IntArray? {
        val clean = raw.trim().removePrefix("v").removePrefix("V").substringBefore('-').substringBefore('+')
        val parts = clean.split('.')
        if (parts.size < 3) return null
        val out = IntArray(3)
        for (i in 0 until 3) {
            out[i] = parts[i].toIntOrNull() ?: return null
        }
        return out
    }
}
