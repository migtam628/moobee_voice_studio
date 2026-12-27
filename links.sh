# Run only on the installer-owned staging copy.
repair_links(){
 local root="$1" n f part
 for n in "Electron Framework" Mantle ReactiveObjC Squirrel; do
  f="$root/Contents/Frameworks/$n.framework"
  [[ -d "$f/Versions/A" && -f "$f/Versions/A/$n" && -d "$f/Versions/A/Resources" ]] || return 1
  ln -sfn A "$f/Versions/Current" || return 1
  for part in "$n" Resources Libraries Helpers; do
   [[ -e "$f/Versions/A/$part" ]] || continue
   ln -sfn "Versions/Current/$part" "$f/$part" || return 1
   [[ "$f/$part" -ef "$f/Versions/A/$part" ]] || return 1
  done
 done
}
