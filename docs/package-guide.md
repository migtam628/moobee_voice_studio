# MooBee Voice Studio 0.3.2 · Apple Silicon AI preview

This release adds local RVC inference to the existing effects and BlackHole output. No VCClient or BlackHole 16ch is needed for local AI. The optional external controller remains under AI models. No chatbot or speech recognition runs in the background.

## Install on the M1

Quit MooBee with Command-Q. Run from the extracted folder on your Mac mini using native Terminal .

    bash run.sh

The installer checks native Homebrew Python 3.12 first. Otherwise it downloads a checksum-verified ARM64 uv tool to install a dedicated Python under MooBeeAI. It leaves the original env folder alone and uses env-arm64 for installation and runtime. Plan for several GB of free space. It creates a separate Python environment under ~/Library/Application Support/MooBeeAI/v3, downloads two starter voices and shared weights, verifies download hashes and runs a local audio test. This first setup requires internet. The app uses cached models afterward. The installer reuses the existing 0.2.1 Electron runtime when possible or downloads the matching Apple Silicon release. It signs the bundle locally in ~/Applications. This is a personal development build without Apple notarization. It keeps your older app, driver and v2 settings. It copies v2 preferences to v3 once when available.

Each MODEL_OK line means four 200 ms synthetic test blocks returned valid samples and at least one was audible by amplitude. This is a throughput check, not a listening test. Sustained processing times above 200 ms cause gaps. Even if faster, the block size alone adds about 200 ms before processing. AI_READY means both model tests passed. WINDOW_LOADED means Electron loaded the window. Neither verifies Discord audio.

## First call

1. Allow microphone access, refresh devices, select the physical mic and send to BlackHole 2ch. Reuse the same alternate output setting that worked. Discord takes BlackHole 2ch as its microphone. Keep speakers or headphones selected for Discord playback.
2. Before starting audio, open AI models and choose VCTK-F or VCTK-M. Original pitch is the starting point. Try +5 or −5 for a different range. Each model and transposition pair creates a profile in the AI tab. The Voice lab pitch slider applies an additional effect afterward.
3. Select a slot and click Assign shortcut. Use slots 2 and 3 for the two voices. Leave 1 on Clean if you want your natural voice available. Press Command-Option with a slot number or B to return to the last voice. Cycling through a regular preset sends a non-AI voice.
4. Start audio and wait for MLX metrics. Monitor through headphones, then test in Discord. Leave calls before testing BlackHole tones. Mic mute does not mute the soundboard or test tones. Command-Option-0 stops everything.
5. Only one model runs at a time. Switching AI models or unmuting reloads the worker. Loading or a worker failure silences the AI mic path. A failed worker retries once. Select a different AI voice and switch back to retry manually. Regular effects can be used independently.

The metrics show time inside the worker, round-trip time from block submission, worker CPU during processing (can exceed 100% on multiple cores), active MLX memory, peak worker RAM and skipped input blocks. MLX memory is not GPU utilization. Round-trip time excludes capture, buffering and Discord transport. The app skips blocks when inference falls behind.

## Models and maintenance

Import trusted RVC v2 40 kHz pitch-guided .pth files, or MLX .npz with its matching .json from the same converter. Import copies into the voices folder. No FAISS index, training, v1 or arbitrary ONNX support. Speaker 0 is used. Delete removes the saved profile, leaving the model file available. Only use models with permission. Setup uses weights-only PyTorch loading. Unsupported checkpoints are rejected. Do not disable that protection.

To repeat the benchmark run bash setup-ai.sh with MooBee closed. For effects only, bash install.sh skips AI setup. The logs are ~/Library/Logs/MooBee-AI-setup.log and ~/Library/Logs/MooBee-Voice-*.log. If the new app fails, quit it and reopen your previous working version. Do not uninstall BlackHole.

## Sources and local tests

The setup downloads tizee/rvc-mlx-realtime at commit 95a69ae2467738c605762bb5e84e8cdcef09d83d from https://github.com/tizee/rvc-mlx-realtime as a runtime dependency. The project archive and weights are not bundled. Review upstream terms before redistribution.
Starter voices are Nekochu's VCTK aggregate F and M checkpoints from https://huggingface.co/Nekochu/RVC-VCTK_Voice-sample . Shared ContentVec and RMVPE assets come from https://huggingface.co/IAHispano/Applio .
Developer checks use node test-stream.js, node test-ipc.js and CHROMIUM=/path/to/chromium python smoke.py with Playwright installed. The browser and IPC tests simulate model responses. verify.py runs real inference.

## 0.3.2 · Voice artwork

Quit the previous app with Command-Q before running bash run.sh. A ready ARM64 v3 installation is reused. Older builds stay installed and v3 settings are shared.

Select a voice, then click Edit icon on its portrait. Choose from 34 images or select a JPG, PNG or WebP file up to 10 MB. Photos are center-cropped to 256 pixels and stored locally under VoiceIcons in the app data directory. Restore automatic returns to the suggested artwork. Changing the selection does not delete stored image files. Each AI transposition can have a different icon. Icons are fictional illustrations and do not depict source speakers. Unknown model names get a digital portrait. Artwork changes do not trigger a model reload.
