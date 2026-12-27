#!/usr/bin/env bash
# Session-only virtual devices. Do not edit system audio configuration.
set -euo pipefail
command -v pactl >/dev/null || { echo "Install pactl (pulseaudio-utils on Debian or Ubuntu)." >&2; exit 1; }
pactl info >/dev/null || { echo "Start your desktop PulseAudio or PipeWire Pulse server." >&2; exit 1; }
module_id(){
 pactl list short modules | awk -v m="$1" -v arg="$2" '$2==m {for(i=3;i<=NF;i++) if($i==arg){print $1;exit}}'
}
sink=$(module_id module-null-sink sink_name=moobee_send)
source_id=$(module_id module-remap-source source_name=moobee_mic)
case "${1:-start}" in
 start)
  created=''
  if [[ -z "$sink" ]]; then
   created=$(pactl load-module module-null-sink sink_name=moobee_send sink_properties=device.description=MooBee_Send rate=48000 channels=2)
  fi
  if [[ -z "$source_id" ]]; then
   if ! pactl load-module module-remap-source master=moobee_send.monitor source_name=moobee_mic source_properties=device.description=MooBee_Mic >/dev/null; then
    if [[ -n "$created" ]]; then pactl unload-module "$created"; fi
    echo "Cannot create MooBee Mic. Check module-remap-source support." >&2
    exit 1
   fi
  fi
  echo 'Send to MooBee_Send in MooBee. Select MooBee_Mic in Discord. Keep system defaults on physical devices.'
  ;;
 stop)
  if [[ -n "$source_id" ]]; then pactl unload-module "$source_id"; fi
  if [[ -n "$sink" ]]; then pactl unload-module "$sink"; fi
  ;;
 *) echo 'Usage: bash linux-audio.sh start|stop' >&2; exit 2;;
esac
