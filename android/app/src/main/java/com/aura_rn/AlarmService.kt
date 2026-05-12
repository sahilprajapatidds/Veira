package com.aura_rn

import android.app.*
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.*
import androidx.core.app.NotificationCompat

class AlarmService : Service() {
    private var mediaPlayer: MediaPlayer? = null
    private var vibrator: Vibrator? = null
    private var wakeLock: PowerManager.WakeLock? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val alarmId = intent?.getIntExtra("ALARM_ID", -1) ?: -1
        val message = intent?.getStringExtra("ALARM_MESSAGE")
        val soundEnabled = intent?.getBooleanExtra("SOUND_ENABLED", false) ?: false
        val vibrationEnabled = intent?.getBooleanExtra("VIBRATION_ENABLED", true) ?: true
        
        acquireWakeLock()
        createNotificationChannel()
        
        val fullScreenIntent = Intent(this, AlarmActivity::class.java).apply {
            this.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_USER_ACTION
            putExtra("ALARM_ID", alarmId)
            putExtra("ALARM_MESSAGE", message)
        }
        
        val fullScreenPendingIntent = PendingIntent.getActivity(
            this,
            0,
            fullScreenIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(this, "ALARM_CHANNEL")
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle("Emergency SOS Alert")
            .setContentText(message ?: "Immediate assistance required!")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setFullScreenIntent(fullScreenPendingIntent, true)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .build()

        startForeground(9999, notification)

        // Force start activity as well
        startActivity(fullScreenIntent)

        startAlarm(soundEnabled, vibrationEnabled)

        return START_STICKY
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                "ALARM_CHANNEL",
                "Emergency Alarm Notifications",
                NotificationManager.IMPORTANCE_MAX
            ).apply {
                description = "Critical channel for emergency SOS alerts"
                setSound(null, null) 
                enableVibration(true)
                setShowBadge(true)
                lockscreenVisibility = Notification.VISIBILITY_PUBLIC
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    setAllowBubbles(true)
                }
            }
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(channel)
        }
    }

    private fun startAlarm(soundEnabled: Boolean, vibrationEnabled: Boolean) {
        // ── SOUND DISABLED FOR TESTING ──────────────────────────────────────
        // Uncomment this block when you want real alarm sound in production.
        //
        // if (soundEnabled) {
        //     try {
        //         mediaPlayer = MediaPlayer.create(this, R.raw.alarm)
        //         mediaPlayer?.isLooping = true
        //         mediaPlayer?.setAudioAttributes(
        //             AudioAttributes.Builder()
        //                 .setUsage(AudioAttributes.USAGE_ALARM)
        //                 .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        //                 .build()
        //         )
        //         mediaPlayer?.start()
        //     } catch (e: Exception) {
        //         e.printStackTrace()
        //     }
        // }
        // ────────────────────────────────────────────────────────────────────

        if (vibrationEnabled) {
            vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vibratorManager = getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
                vibratorManager.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            }

            val pattern = longArrayOf(0, 500, 500)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator?.vibrate(VibrationEffect.createWaveform(pattern, 0))
            } else {
                @Suppress("DEPRECATION")
                vibrator?.vibrate(pattern, 0)
            }
        }
    }

    private fun acquireWakeLock() {
        val powerManager = getSystemService(Context.POWER_SERVICE) as PowerManager
        wakeLock = powerManager.newWakeLock(
            PowerManager.SCREEN_BRIGHT_WAKE_LOCK or PowerManager.ACQUIRE_CAUSES_WAKEUP or PowerManager.ON_AFTER_RELEASE,
            "AuraRN:WakeLock"
        )
        wakeLock?.acquire(10 * 60 * 1000L) // 10 minutes
    }

    override fun onDestroy() {
        mediaPlayer?.stop()
        mediaPlayer?.release()
        vibrator?.cancel()
        if (wakeLock?.isHeld == true) {
            wakeLock?.release()
        }
        super.onDestroy()
    }
}
