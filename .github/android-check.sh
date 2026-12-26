#!/bin/bash
# Used by android-check.yml, with a running emulator.
app=io.github.rolledbytwo.eteris; mkdir -p seen
adb shell pm list packages | grep -iE 'chrome|browser|webview'
adb install -r public/Eteris.apk || exit 1
adb logcat -c
adb shell monkey -p $app -c android.intent.category.LAUNCHER 1
sleep 25
adb exec-out screencap -p > seen/start.png
adb logcat -d > seen/log.txt
adb logcat -d -b crash > seen/crash.txt
adb shell dumpsys activity activities > seen/activities.txt
grep -E "topResumedActivity|mResumedActivity|ResumedActivity" seen/activities.txt | head -5
echo "--- crash"; cat seen/crash.txt | head -80
if grep -q "Process: $app" seen/crash.txt seen/log.txt; then echo "::error::Eteris crashed"; exit 1; fi
echo "stayed open"
