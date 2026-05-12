package com.aura_rn

import android.content.Intent
import android.os.Build
import android.util.Log
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import io.invertase.firebase.messaging.ReactNativeFirebaseMessagingService

class SOSMessagingService : ReactNativeFirebaseMessagingService() {
    private val TAG = "SOSMessagingService"

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        val data = remoteMessage.data
        val notification = remoteMessage.notification

        Log.d(TAG, "Incoming FCM Message: Data=$data, Notification=${notification?.title}")

        // ── PRIMARY TRIGGER: backend sends data["alert"] = "true" / "false" / null ──
        //
        //   "true"          → show full-screen SOS alert immediately
        //   "false"         → notification received but NO alert shown (e.g. SOS cancelled)
        //   null / missing  → not an SOS payload, ignore silently
        //
        val alertValue = data["alert"]   // raw string from backend

        // Accept "true", "1", or "yes" — backend currently sends "1"
        var shouldShowAlert = alertValue?.trim()?.lowercase() in listOf("true", "1", "yes")

        // ── FALLBACK CHECK: If data is empty, check Title/Body for keywords ────────
        if (!shouldShowAlert) {
            val title = (data["title"] ?: notification?.title ?: "").lowercase()
            val body = (data["message"] ?: data["body"] ?: notification?.body ?: "").lowercase()
            
            val triggerPhrases = listOf("sos alert", "i need your help", "emergency", "help me")
            if (triggerPhrases.any { title.contains(it) || body.contains(it) } || title.contains("sos")) {
                Log.d(TAG, "Fallback Trigger — Emergency phrase or 'sos' found in Title/Body")
                shouldShowAlert = true
            }
        }

        Log.d(TAG, "shouldShowAlert = $shouldShowAlert")

        if (shouldShowAlert) {
            Log.d(TAG, "CRITICAL: alert=true received — launching SOS alarm screen")

            val senderName = data["sender_name"]
            val messageBody = data["message"]
                ?: data["body"]
                ?: if (!senderName.isNullOrEmpty()) "SOS from $senderName" else null
                ?: notification?.body
                ?: "Emergency SOS Alert"

            // Start AlarmService → it will acquire wake lock + show fullscreen notification
            val serviceIntent = Intent(this, AlarmService::class.java).apply {
                putExtra("ALARM_ID", System.currentTimeMillis().toInt())
                putExtra("ALARM_MESSAGE", messageBody)
                putExtra("SOUND_ENABLED", false)      // sound commented out for now
                putExtra("VIBRATION_ENABLED", true)
            }

            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startForegroundService(serviceIntent)
                } else {
                    startService(serviceIntent)
                }
                Log.d(TAG, "AlarmService started successfully.")
                // If we handled it natively, we don't call super to prevent RN-Firebase 
                // from showing a duplicate/standard notification.
                return 
            } catch (e: Exception) {
                Log.e(TAG, "Failed to start AlarmService — trying direct Activity launch", e)

                // Last-resort fallback: direct Activity start (unreliable on Android 10+)
                val activityIntent = Intent(this, AlarmActivity::class.java).apply {
                    putExtra("ALARM_MESSAGE", messageBody)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
                    addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
                }
                startActivity(activityIntent)
                return
            }

        } else if (alertValue?.trim()?.lowercase() in listOf("false", "0")) {
            // alert=false/0 → backend cancelled/resolved the SOS — no UI shown
            Log.d(TAG, "alert=false/0 received — SOS resolved, no alarm triggered.")

        } else {
            // alert key is null/missing → regular notification, not SOS-related
            Log.d(TAG, "alert key absent or null — treating as non-SOS notification.")
        }

        // Always call super so the standard RN-Firebase JS listeners still fire
        super.onMessageReceived(remoteMessage)
    }
}
