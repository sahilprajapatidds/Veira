package com.aura_rn

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.provider.Settings
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class AlarmModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "AlarmModule"
    }

    @ReactMethod
    fun checkOverlayPermission(promise: Promise) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            promise.resolve(Settings.canDrawOverlays(reactApplicationContext))
        } else {
            promise.resolve(true)
        }
    }

    @ReactMethod
    fun openOverlaySettings() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                android.net.Uri.parse("package:" + reactApplicationContext.packageName)
            )
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            reactApplicationContext.startActivity(intent)
        }
    }

    @ReactMethod
    fun setAlarm(timeMs: Double, id: Int) {
        val alarmManager = reactApplicationContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(reactApplicationContext, AlarmReceiver::class.java).apply {
            putExtra("ALARM_ID", id)
        }
        
        val pendingIntent = PendingIntent.getBroadcast(
            reactApplicationContext,
            id,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            alarmManager.setExactAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP,
                timeMs.toLong(),
                pendingIntent
            )
        } else {
            alarmManager.setExact(
                AlarmManager.RTC_WAKEUP,
                timeMs.toLong(),
                pendingIntent
            )
        }
    }

    @ReactMethod
    fun triggerNow(id: Int, message: String?, soundEnabled: Boolean, vibrationEnabled: Boolean) {
        val intent = Intent(reactApplicationContext, AlarmService::class.java).apply {
            putExtra("ALARM_ID", id)
            putExtra("ALARM_MESSAGE", message)
            putExtra("SOUND_ENABLED", soundEnabled)
            putExtra("VIBRATION_ENABLED", vibrationEnabled)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            reactApplicationContext.startForegroundService(intent)
        } else {
            reactApplicationContext.startService(intent)
        }
    }

    @ReactMethod
    fun triggerWithDelay(delaySeconds: Int, id: Int, message: String?, soundEnabled: Boolean, vibrationEnabled: Boolean) {
        val alarmManager = reactApplicationContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(reactApplicationContext, AlarmReceiver::class.java).apply {
            putExtra("ALARM_ID", id)
            putExtra("ALARM_MESSAGE", message)
            putExtra("SOUND_ENABLED", soundEnabled)
            putExtra("VIBRATION_ENABLED", vibrationEnabled)
        }
        
        val pendingIntent = PendingIntent.getBroadcast(
            reactApplicationContext,
            id,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val triggerTime = System.currentTimeMillis() + (delaySeconds * 1000L)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            alarmManager.setExactAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP,
                triggerTime,
                pendingIntent
            )
        } else {
            alarmManager.setExact(
                AlarmManager.RTC_WAKEUP,
                triggerTime,
                pendingIntent
            )
        }
    }

    @ReactMethod
    fun cancelAlarm(id: Int) {
        val alarmManager = reactApplicationContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(reactApplicationContext, AlarmReceiver::class.java)
        val pendingIntent = PendingIntent.getBroadcast(
            reactApplicationContext,
            id,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        alarmManager.cancel(pendingIntent)
        
        // Also stop service if it's running
        reactApplicationContext.stopService(Intent(reactApplicationContext, AlarmService::class.java))
    }

    @ReactMethod
    fun isXiaomiDevice(promise: Promise) {
        val manufacturer = Build.MANUFACTURER
        promise.resolve(manufacturer.equals("Xiaomi", ignoreCase = true))
    }

    @ReactMethod
    fun openAppDetails() {
        val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS)
        intent.data = android.net.Uri.parse("package:" + reactApplicationContext.packageName)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        reactApplicationContext.startActivity(intent)
    }

    @ReactMethod
    fun openMiuiPermissions() {
        try {
            // MIUI 8+
            val intent = Intent("miui.intent.action.APP_PERM_EDITOR")
            intent.setClassName("com.miui.securitycenter", "com.miui.permcenter.permissions.PermissionsEditorActivity")
            intent.putExtra("extra_pkgname", reactApplicationContext.packageName)
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            reactApplicationContext.startActivity(intent)
        } catch (e: Exception) {
            // Fallback to app details
            openAppDetails()
        }
    }

    // ── TEST MODE ──────────────────────────────────────────────────────────────
    // Schedules a repeating SOS alert every 5 minutes so you can test:
    //   1. App open (foreground)
    //   2. App closed, device unlocked (background/killed)
    //   3. App closed, device locked (lock screen)
    // Call stopTestMode() to cancel all pending test alarms.

    private val TEST_ALARM_BASE_ID = 9000
    private val TEST_INTERVAL_MS = 1 * 60 * 1000L   // 1 minute
    private val TEST_TOTAL_ROUNDS = 20               // runs for up to 20 min

    @ReactMethod
    fun startTestMode(promise: Promise) {
        try {
            val alarmManager = reactApplicationContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val now = System.currentTimeMillis()

            for (i in 0 until TEST_TOTAL_ROUNDS) {
                val triggerAt = now + (i + 1) * TEST_INTERVAL_MS
                val intent = Intent(reactApplicationContext, AlarmReceiver::class.java).apply {
                    putExtra("ALARM_ID", TEST_ALARM_BASE_ID + i)
                    putExtra("ALARM_MESSAGE", "[TEST #${i + 1}] SOS Alert — device lock screen test")
                    putExtra("SOUND_ENABLED", false)   // sound commented out
                    putExtra("VIBRATION_ENABLED", true)
                }
                val pendingIntent = PendingIntent.getBroadcast(
                    reactApplicationContext,
                    TEST_ALARM_BASE_ID + i,
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    alarmManager.setExactAndAllowWhileIdle(
                        AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent
                    )
                } else {
                    alarmManager.setExact(
                        AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent
                    )
                }
            }
            android.util.Log.d("AlarmModule", "TEST MODE: Scheduled $TEST_TOTAL_ROUNDS SOS alerts every 5 min")
            promise.resolve("Test mode started — SOS will fire every 5 minutes")
        } catch (e: Exception) {
            android.util.Log.e("AlarmModule", "Failed to start test mode", e)
            promise.reject("TEST_MODE_ERROR", e.message)
        }
    }

    @ReactMethod
    fun stopTestMode(promise: Promise) {
        try {
            val alarmManager = reactApplicationContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            for (i in 0 until TEST_TOTAL_ROUNDS) {
                val intent = Intent(reactApplicationContext, AlarmReceiver::class.java)
                val pendingIntent = PendingIntent.getBroadcast(
                    reactApplicationContext,
                    TEST_ALARM_BASE_ID + i,
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                alarmManager.cancel(pendingIntent)
            }
            // Also stop any currently running alarm service
            reactApplicationContext.stopService(Intent(reactApplicationContext, AlarmService::class.java))
            android.util.Log.d("AlarmModule", "TEST MODE: All test alarms cancelled")
            promise.resolve("Test mode stopped")
        } catch (e: Exception) {
            android.util.Log.e("AlarmModule", "Failed to stop test mode", e)
            promise.reject("TEST_STOP_ERROR", e.message)
        }
    }
    // ── END TEST MODE ──────────────────────────────────────────────────────────
}

