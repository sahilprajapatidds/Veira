package com.aura_rn

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build

class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val alarmId = intent.getIntExtra("ALARM_ID", -1)
        val message = intent.getStringExtra("ALARM_MESSAGE")
        val soundEnabled = intent.getBooleanExtra("SOUND_ENABLED", false)
        val vibrationEnabled = intent.getBooleanExtra("VIBRATION_ENABLED", true)

        val serviceIntent = Intent(context, AlarmService::class.java).apply {
            putExtra("ALARM_ID", alarmId)
            putExtra("ALARM_MESSAGE", message)
            putExtra("SOUND_ENABLED", soundEnabled)
            putExtra("VIBRATION_ENABLED", vibrationEnabled)
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(serviceIntent)
        } else {
            context.startService(serviceIntent)
        }
    }
}
