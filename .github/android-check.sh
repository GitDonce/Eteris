#!/bin/bash
# Used by android-check.yml, with a running emulator: installs the app from the site and uses it like a person does.
# The counter is cut off first, so that a check is never counted as a listener.
adb root > /dev/null; adb wait-for-device; sleep 3
for ip in $(getent ahosts eteris-songs.rolledbytwo.workers.dev | awk '{print $1}' | sort -u); do
  case $ip in *:*) adb shell ip6tables -I OUTPUT -d "$ip" -j REJECT ;; *) adb shell iptables -I OUTPUT -d "$ip" -j REJECT ;; esac
done
adb install -r public/Eteris.apk || exit 1
exec node .github/android-check.mjs
