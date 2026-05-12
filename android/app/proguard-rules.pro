# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# Keep SOS and Alarm native components from being obfuscated or removed in Release builds
-keep class com.aura_rn.SOSMessagingService { *; }
-keep class com.aura_rn.AlarmService { *; }
-keep class com.aura_rn.AlarmActivity { *; }
-keep class com.aura_rn.AlarmReceiver { *; }
-keep class com.aura_rn.AlarmModule { *; }
