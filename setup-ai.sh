#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
[[ "$(uname -s)-$(uname -m)" == Darwin-arm64 ]] || { echo 'Apple Silicon required'; exit 1; }
root="$HOME/Library/Application Support/MooBeeAI/v3"
mkdir -p "$root/voices" "$root/engine/assets/contentvec" "$root/engine/assets/predictors" "$HOME/Library/Logs"
exec > >(tee "$HOME/Library/Logs/MooBee-AI-setup.log") 2>&1
fetch(){
 local url="$1" out="$2" hash="$3"
 if [[ -s "$out" && "$(shasum -a 256 "$out"|cut -d' ' -f1)" == "$hash" ]]; then return; fi
 echo "Fetching $(basename "$out")"
 curl -fL --retry 3 --proto '=https' --proto-redir '=https' "$url" -o "$out.part"
 [[ "$(shasum -a 256 "$out.part"|cut -d' ' -f1)" == "$hash" ]] || { echo 'Download checksum mismatch'; exit 1; }
 mv "$out.part" "$out"
}
source ./native.sh
rev=95a69ae2467738c605762bb5e84e8cdcef09d83d
fetch "https://codeload.github.com/tizee/rvc-mlx-realtime/zip/$rev" "$root/source.zip" fc1d2075ac45c6f106bb86db2d6d763c4129833df15a7bf5d860a8f488533be9
unzip -qo "$root/source.zip" -d "$root"
ditto "$root/rvc-mlx-realtime-$rev/rvc_mlx_rt" "$root/engine/rvc_mlx_rt"
base=https://huggingface.co/IAHispano/Applio/resolve/main/Resources
assets="$root/engine/assets"
fetch "$base/embedders/contentvec/pytorch_model.bin" "$assets/contentvec/pytorch_model.bin" d8dd400e054ddf4e6be75dab5a2549db748cc99e756a097c496c099f65a4854e
fetch "$base/embedders/contentvec/config.json" "$assets/contentvec/config.json" 2ddde063b795d38d9051a7215a092fecf4cfe148b54251e38de51d88d356898b
fetch "$base/predictors/rmvpe.pt" "$assets/predictors/rmvpe.pt" 6d62215f4306e3ca278246188607209f09af3dc77ed4232efdd069798c4ec193
v=https://huggingface.co/Nekochu/RVC-VCTK_Voice-sample/resolve/main
fetch "$v/F/All_F/F.pth" "$root/voices/VCTK-F.pth" eb178239c59dea86a0f78168baa386fa696bdd410a08c9f90ce0f559c6d25d25
fetch "$v/M/ALL_M-harvest%20CKPT/ALL_M-harvest.pth" "$root/voices/VCTK-M.pth" 76076e1d6a634fbc20b685038e33874b3fac1ac027b651df95ea28d5af3cf66e
export PYTHONPATH="$root/engine" PYTHONNOUSERSITE=1
"$py" verify.py "$root/voices/VCTK-F.pth" "$root/voices/VCTK-M.pth"
touch "$root/ready-arm64"
echo AI_READY
