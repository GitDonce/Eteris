#!/bin/bash
# Used by android-check.yml, with a running emulator. Starts the app the three ways people do.
app=io.github.rolledbytwo.eteris; mkdir -p seen; bad=0
echo "Android $(adb shell getprop ro.build.version.release), API $(adb shell getprop ro.build.version.sdk)"
adb shell pm list packages | grep -iE 'chrome'
adb shell 'echo "chrome --disable-fre --no-default-browser-check --no-first-run" > /data/local/tmp/chrome-command-line'
adb shell am set-debug-app --persistent com.android.chrome
adb install -r public/Eteris.apk || exit 1
adb logcat -c; adb logcat -b crash -c
look() { # name
  sleep 14
  adb exec-out screencap -p > "seen/$1.png"
  adb shell dumpsys activity activities > "seen/$1.txt"
  echo "$1: $(grep -m1 -E 'topResumedActivity|mResumedActivity|ResumedActivity' "seen/$1.txt")"
  grep -m1 -E 'topResumedActivity|mResumedActivity|ResumedActivity' "seen/$1.txt" | grep -qE "chrome|$app" || { echo "::error::$1: Eteris is not on the screen"; bad=1; }
  adb shell input keyevent KEYCODE_HOME; sleep 1
}
adb shell monkey -p $app -c android.intent.category.LAUNCHER 1 > /dev/null; look icon
adb shell am start -n $app/com.google.androidbrowserhelper.trusted.LauncherActivity -a android.intent.action.VIEW -d 'https://rolledbytwo.github.io/Eteris/?car' > /dev/null; look car
adb shell am force-stop $app; adb shell monkey -p $app -c android.intent.category.LAUNCHER 1 > /dev/null; look again
adb logcat -d > seen/log.txt; adb logcat -d -b crash > seen/crash.txt
if grep -q "Process: $app" seen/crash.txt seen/log.txt; then grep -A30 "Process: $app" seen/crash.txt | head -60; echo "::error::Eteris crashed"; bad=1; fi
[ $bad = 0 ] && echo "all good"
exit $bad
