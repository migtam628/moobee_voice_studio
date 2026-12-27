# MooBee Voice Studio

**Live voice effects for Windows, macOS and Linux.**

MooBee turns a physical microphone into a voice you can send to Discord. Try a radio filter, switch to a local RVC voice, or play a soundboard clip without changing Discord's input. Nine keyboard shortcuts keep the voices you use most within reach.

[Product page](https://migtam628.github.io/moobee_voice_studio/) · [Install](#desktop-setup) · [Connect Discord](#connect-discord) · [Set up AI](#local-ai-voices) · [Customize](#voice-lab) · [Shortcuts](#keyboard-shortcuts) · [Troubleshoot](#troubleshooting)

![MooBee Voice Studio showing the 24 illustrated presets, Robot controls and nine voice slots](docs/images/studio.jpg)

> **0.4.0 desktop preview** · [Download source ZIP](https://github.com/migtam628/moobee_voice_studio/archive/refs/heads/main.zip) · [Desktop builds](https://github.com/migtam628/moobee_voice_studio/actions/workflows/desktop.yml)
>
> The shared desktop app includes all 24 effects, custom voices and icons, nine shortcuts, the soundboard and external VCClient controls. Integrated MLX voice conversion requires an Apple Silicon Mac. The ZIP contains source and setup scripts. Virtual audio drivers are separate.

## Desktop setup

Extract the ZIP first. Run commands from the folder containing `package.json`. Use a physical mic for **Source** and headphones for both **Monitor on** and Discord playback. Keep your normal system output on the headphones.

| Platform | First launch | MooBee **Send to** | Discord **Microphone** |
|---|---|---|---|
| Windows x64 | Double-click `run.cmd` | CABLE Input | CABLE Output |
| macOS Apple Silicon | `bash install.sh` or [full AI setup](#full-setup-with-local-ai) | BlackHole 2ch | BlackHole 2ch |
| Linux x64 | `bash linux-audio.sh start` then `bash run.sh` | MooBee_Send | MooBee_Mic |

### Windows

Install [Node.js 24 LTS](https://nodejs.org/) with npm and [VB-CABLE](https://vb-audio.com/Cable/). Follow the driver installer and restart Windows if requested. In PowerShell, open the extracted project and run the following.

```powershell
.\run.cmd
```

The launcher installs dependencies and starts Electron. For subsequent launches from this folder use `npm.cmd start`. If **Refresh devices** fails, check Windows microphone access for desktop apps. If the wrong voice reaches Discord, verify that Discord is listening to **CABLE Output**. Close hides the window to the tray. Use the tray menu to quit.

### Linux

**Debian or Ubuntu package** — Download the Linux artifact from the [desktop workflow](https://github.com/migtam628/moobee_voice_studio/actions/workflows/desktop.yml), extract it and open the folder containing the .deb in a terminal. The package installs the app under /opt, a desktop menu entry and Electron's root-owned sandbox helper.

```bash
sudo apt install ./moobee-voice-studio_0.4.0_amd64.deb
moobee-audio start
moobee-voice-studio
```

Use `moobee-audio stop` when finished. If the source version reports a sandbox helper error, use the installed package. Keep Chromium sandboxing enabled.

**From source** — Use a desktop session with Node.js 24, npm and PulseAudio or PipeWire with Pulse compatibility. Install `pactl` from your distribution if missing. On Debian or Ubuntu it is in `pulseaudio-utils`. Run as your regular desktop user.

```bash
bash linux-audio.sh start
bash run.sh
```

The helper creates a session-only sink and exposes its monitor as a microphone. Repeating start reuses the pair. After a sound server restart, run the helper again and refresh devices. Subsequent app launches can use `npm start`. Closing the window quits the Linux app. To remove the virtual devices after leaving the call, run `bash linux-audio.sh stop`. This unloads only modules named `moobee_send` and `moobee_mic` created with the helper's module types.

### Test before a call

Choose **Robot**, start audio and watch the meter. Leave calls before pressing **Test** because it sends two tones even when muted. A **2/2** result confirms the virtual cable return. Then use Discord's **Mic Test** and switch from Robot to Clean. To preview without installing a cable, explicitly select headphones as the output and keep the volume low.

For external AI, start a compatible VCClient on port 18888. Route its output into a separate virtual cable, select that cable's recording end as MooBee's **Source**, choose **Clean** and use the platform destination above. Open **AI models → Read model slots** to switch voices. The slot controls require a running converter and do not install it.

## Choose a voice

| If you want to… | Start here | What to expect |
|---|---|---|
| Check the microphone | **Clean** | Your normal voice with the default settings |
| Make sure Discord hears the effect | **Robot** | A distinctive metallic sound that's easy to recognize |
| Sound like a dispatcher | **Dispatch** or **Radio** | A narrower frequency range with no AI download |
| Change the character of your voice | **AI models** | Local conversion using one model at a time. Allow time for loading and processing |
| Build a personal preset | **Voice lab** | Save a copy, adjust the controls, pick an icon and assign a slot |

### Built-in library

| Category | Presets |
|---|---|
| Natural | Clean, Feminine, Masculine, Sunrise, Velvet |
| Deep | Bass, Demon, Narrator, Titan, Phantom |
| Sci-fi | Robot, Alien, Cyborg, Android, Drone, Glitch |
| Cartoon | Chipmunk, Pixie, Helium, Arcade |
| Radio | Radio, Dispatch, Submarine, Pilot |

The 24 built-in presets use audio effects. **Feminine** and **Masculine** change pitch and tone. **VCTK-F** and **VCTK-M** use trained voice models. Search by name or click the star beside a selected voice to add it to **Favorites**.

## Install on macOS

You need an Apple Silicon Mac, a physical microphone, headphones and a copy of this project. For Discord, install [BlackHole 2ch](https://existential.audio/blackhole/). If it already appears in your audio devices, keep your current installation.

The full setup needs internet access and several GB of free space for Python, the MLX engine, model downloads and converted weights. The bundled Electron runtime targets macOS 13 or later. AI dependencies have their own OS requirements. The ARM64 dependency check for this build targeted macOS 27 with Python 3.12.

### Full setup with local AI

Quit older copies with **Command-Q**. Closing the window leaves MooBee running in the menu bar. With Git installed, run this in Terminal for a fresh installation.

```bash
cd ~/Downloads && \
git clone https://github.com/migtam628/moobee_voice_studio.git && \
cd moobee_voice_studio && \
/usr/bin/arch -arm64 /bin/bash run.sh
```

**Using the ZIP instead?** Extract it in Downloads, open Terminal and run the following.

```bash
cd ~/Downloads/moobee_voice_studio-main && \
/usr/bin/arch -arm64 /bin/bash run.sh
```

For the optional commands below, start in the project folder containing `run.sh`. If you already have a clone, use `git pull --ff-only` in that folder before rerunning the installer.

The launcher reuses a ready ARM64 environment. On a fresh install, it locates or installs native Python, checks Metal, downloads the two starter voices and tests them. It then builds and locally signs the app in `~/Applications`. The build does not include Apple notarization.

| Terminal message | What it confirms |
|---|---|
| `PYTHON_ARM64_OK` | The interpreter is native ARM64 Python 3.12 |
| `MLX_GPU_OK` | MLX completed a small GPU calculation |
| `MODEL_OK` | A starter model returned valid samples in the synthetic audio test |
| `AI_READY` | Both starter models passed that test |
| `FRAMEWORK_PATHS_OK` and `SIGNATURE_OK` | The installer checked the application bundle |
| `WINDOW_LOADED` | The window loaded. Check audio separately below |

Existing installations may print `Reusing the existing AI installation` and skip the model tests.

<details>
<summary>Install the effects and soundboard without downloading AI models</summary>

From the project folder, run the app installer directly.

```bash
/usr/bin/arch -arm64 /bin/bash install.sh
```

You can run the full setup later. Keep the extracted folder if you plan to repeat the benchmark or reinstall.

</details>

## Connect Discord

**macOS example.** For Windows or Linux, substitute both device names from the [desktop setup table](#desktop-setup). Select it as MooBee's destination and Discord's microphone. Keep Discord playback on your headphones so the other people in the call don't hear themselves.

![Example routing with USB Microphone as source, BlackHole 2ch as destination and headphones for monitoring](docs/images/routing.jpg)

| App | Control | Select |
|---|---|---|
| MooBee | Source | Your physical microphone, such as a USB headset |
| MooBee | Send to | BlackHole 2ch (Virtual) |
| MooBee | Monitor on | Headphones |
| Discord → Voice & Video | Microphone / Input Device | BlackHole 2ch (Virtual) |
| Discord → Voice & Video | Speaker / Output Device | Headphones |

### First audio test

1. In MooBee, click **Refresh devices** and allow microphone access. Select the devices above.
2. Choose **Robot** and click **Start audio**. Speak and watch the level meter.
3. At low headphone volume, enable **Hear myself**. If you hear Robot, local processing works. Turn monitoring off before testing Discord.
4. Outside a call, click **Test BlackHole**. A **2/2** result means both test tones made the round trip through the virtual device.
5. In Discord, open **User Settings → Voice & Video** and run **Mic Test**. Speak, switch between Clean and Robot and listen for the change. Stop the test before joining a call.

> [!WARNING]
> **Mute mic** silences your microphone. Soundboard clips and BlackHole test tones can still be transmitted. Leave calls before running the tone test. Press **Command-Option-0** to stop all MooBee audio.

### Where the sound goes

```mermaid
flowchart TD
    A["Physical microphone"] --> B{"Selected voice"}
    B -->|Preset| D["Voice Lab effects"]
    B -->|AI profile| C["Local RVC model on MLX"]
    C --> D
    D --> E["Mic level and mute"]
    E --> F["Mixer and meter"]
    G["Soundboard"] --> F
    F --> H["BlackHole 2ch"]
    H --> I["Discord microphone"]
    F -->|Hear myself| J["Headphones"]
    K["Discord playback"] --> J
```

The meter and headphone monitor are upstream of Discord. Hearing yourself proves the effects are working. The BlackHole test checks the next part of the route.

## Local AI voices

The integrated engine runs on your Mac. **VCClient is optional.** After setup, use your physical microphone as the source and keep the same BlackHole 2ch destination.

![Local AI model picker with VCTK-F and VCTK-M and a five-semitone transposition](docs/images/models.jpg)

1. Open **AI models**. Start with **Original pitch**, then click **VCTK-F.pth** or **VCTK-M.pth**.
2. The selected model and transposition become a profile under **AI**. Leave the separate Voice Lab pitch control at zero while comparing models.
3. Click **Start audio** if needed. Wait for the MLX status before speaking. The first use of a new checkpoint can take longer while its weights are converted.
4. Select a slot under **Assign current voice to**, then click **Assign shortcut**.

### Example setup for three voices

| Slot | Selection | Why use it |
|---|---|---|
| 1 | Clean | A deliberate way back to your natural voice |
| 2 | VCTK-F with +5 semitones | A higher starting point. Compare with Original pitch or +9 |
| 3 | VCTK-M with Original pitch | A baseline to compare with −5 or −9 |

Select the transposition **before** clicking a model. Different transpositions can have separate icons and shortcuts. Press **Command-Option-B** to alternate between your two most recent voices.

Only one local model runs at a time. Switching models or unmuting an AI voice reloads the worker. During loading or a worker failure the AI microphone path stays silent. MooBee retries a failed worker once. Choosing a regular effect returns to the non-AI microphone path.

### Import another model

Use models you trust and have permission to use. The starter voices come from the [VCTK voice sample collection](https://huggingface.co/Nekochu/RVC-VCTK_Voice-sample). Check the format before downloading a new one.

| File | Support in 0.4.0 on Apple Silicon |
|---|---|
| `.pth` | RVC v2, 40 kHz, pitch-guided (F0) checkpoint |
| `.npz` | MLX weights from the compatible converter plus a matching `.json` in the same folder |
| `.index` | No retrieval index is used |
| `.onnx`, RVC v1, Beatrice | Unsupported by the built-in engine |

Click **AI models → Import model**, select the file, then choose its new entry. For an MLX pair such as `Studio.npz` and `Studio.json`, select the NPZ. The importer copies both files. You can also click **Folder**, copy files there and click **Refresh**.

```bash
open "$HOME/Library/Application Support/MooBeeAI/v3/voices"
```

Deleting a profile removes its saved settings and resets its assigned slots. The model file stays on disk.

<details>
<summary>Optional external VCClient routing</summary>

For a compatible [VCClient](https://github.com/w-okada/voice-changer) setup, route your physical mic through VCClient and send its output to **BlackHole 16ch**. Choose **BlackHole 16ch** as MooBee's source, select **Clean**, and send to **BlackHole 2ch**. Discord still takes 2ch.

**AI models → Optional external VCClient → Read model slots** queries the local HTTP API at `127.0.0.1:18888`. It expects `/info` and `/update_settings`. If your edition lacks those endpoints, change models in VCClient itself.

</details>

## Voice Lab

<img align="right" width="210" src="docs/images/lab.jpg" alt="Voice Lab controls and shortcut assignment for VCTK-F plus five semitones">

**Example — make a custom radio voice**

1. Select **Radio**, enter `Night Dispatch` in **New voice name**, and click **Save as**. This creates a copy before you edit.
2. Set pitch to **−2 st**, tone to **+35%**, modulation to **0 Hz**, and leave the radio filter on.
3. Monitor through headphones. Adjust the mic level until speech is clear.
4. Assign the new voice to slot **4** and star it for quick access.

| Control | Range | Effect |
|---|---|---|
| Pitch | −12 to +12 semitones | Raises or lowers pitch after any AI conversion |
| Tone | −80 to +80% | Changes the balance between warmth and brightness |
| Modulation | 0 to 180 Hz | Adds a metallic pulse. Zero turns it off |
| Mic level | 0 to 160% | Adjusts microphone volume independently of clips |
| Radio filter | On or off | Narrows the frequency range and adds distortion |

Changes save automatically for the selected profile. **Reset** restores a built-in preset's defaults or the original settings of a saved copy.

<br clear="right">

### Change a voice icon

![The icon picker with illustrated voice effects and studio portraits](docs/images/icons.jpg)

Select a voice and click **Edit icon** beneath its portrait. Pick one of 34 illustrations or choose a PNG, JPEG or WebP photo up to 10 MB. MooBee center-crops custom images to 256 × 256 pixels and stores them locally. **Restore automatic** returns to the suggested icon. The portraits are illustrations, not photos of the model speakers.

## Soundboard

![Soundboard with Chime, Level up, Oops and Bleep pads plus import and stop controls](docs/images/soundboard.jpg)

Start audio, open **Soundboard** and click a pad to play it through the same output as your voice. **+ Import** accepts up to 12 additional clips per session, each up to 12 MB and 60 seconds. Clips can overlap. **Stop clips** ends playback while keeping the mic live. Imported clips last until you quit.

## Keyboard shortcuts

Use **Ctrl+Alt** in place of **Command+Option** on Windows and Linux. Desktop environments, particularly Wayland sessions, may reserve shortcuts. Check the footer for unavailable keys and use the on-screen buttons instead. The Quit shortcut below is Mac-specific.

| Shortcut | Action |
|---|---|
| <kbd>⌘</kbd> + <kbd>⌥</kbd> + <kbd>1–9</kbd> | Select the voice assigned to that slot |
| <kbd>⌘</kbd> + <kbd>⌥</kbd> + <kbd>←</kbd> or <kbd>→</kbd> | Cycle through the nine slots |
| <kbd>⌘</kbd> + <kbd>⌥</kbd> + <kbd>B</kbd> | Return to the last voice |
| <kbd>⌘</kbd> + <kbd>⌥</kbd> + <kbd>M</kbd> | Mute or unmute the mic |
| <kbd>⌘</kbd> + <kbd>⌥</kbd> + <kbd>0</kbd> | Stop all audio |
| <kbd>⌘</kbd> + <kbd>Q</kbd> | Quit when MooBee is focused |

The default order is **Clean, Feminine, Masculine, Bass, Robot, Demon, Alien, Radio, Chipmunk**. 

## Troubleshooting

| Symptom | First check | Next step |
|---|---|---|
| No input level | Confirm the physical mic is selected and unmuted | Allow MooBee under **System Settings → Privacy & Security → Microphone**, then reopen it |
| **Test BlackHole** is disabled | Select BlackHole 2ch as the destination | Click **Start audio** |
| You hear yourself but the return test gives 0/2 or 1/2 | Stop audio and enable **Use alternate direct output** | Restart audio and retest. Check BlackHole mute, volume and sample rates in Audio MIDI Setup |
| Return test passes but Discord is silent | Check Discord's mic permission and select BlackHole 2ch explicitly | Try Voice Activity, disable noise suppression for the test, and check channel mute |
| Discord hears your natural voice | Check that Discord is using BlackHole | Select Robot to verify the path, then reselect the AI profile |
| Echo or doubled speech | Turn off **Hear myself** during Discord Mic Test | Use headphones and keep system playback off BlackHole |
| Audio stops after plugging in a headset | Device changes stop the active stream | Refresh devices, reselect the route and start again |
| AI is choppy | Watch inference time and the dropped-block counter | Close heavy apps, repeat the benchmark or use a built-in effect |
| Pip selects Intel wheels on an M-series Mac | Check for `x86_64` in the setup log | Use the ARM64 launch command above and check for `PYTHON_ARM64_OK` |
| Launch report says Electron Framework is missing | Quit other versions | Rebuild with `install.sh` from the extracted package. Check for `FRAMEWORK_PATHS_OK` and `SIGNATURE_OK` |

### Measure AI performance

MooBee submits **200 ms** blocks. If inference repeatedly takes longer than 200 ms, input blocks can be dropped. A 90 ms inference reading is only the model's processing time. Capture, buffering, playback and Discord transport add delay. The MLX memory figure measures allocated memory, not GPU utilization.

To repeat the model benchmark, quit MooBee and rerun setup from the extracted package. This also checks the runtime and downloads any missing dependencies.

```bash
/usr/bin/arch -arm64 /bin/bash setup-ai.sh
```

To inspect the latest setup results without rerunning the installer, use the existing log.

```bash
grep -E 'PYTHON_ARM64_OK|MLX_GPU_OK|MODEL_OK|WARNING|ERROR|AI_READY' \
  "$HOME/Library/Logs/MooBee-AI-setup.log"
```

App installation and launch logs are under `~/Library/Logs/MooBee-Voice-*`. For a [bug report](https://github.com/migtam628/moobee_voice_studio/issues), include the app and macOS versions, Mac chip, chosen audio devices, output mode, return-test result and steps to reproduce. Remove usernames, private paths and other identifying details before sharing logs.

## Working on the project

| Location | Purpose |
|---|---|
| [app](app) | Electron shell, audio worklets, Voice Lab, AI controller and Python inference worker |
| [assets](assets) | macOS bundle metadata and application icon |
| [run.sh](run.sh) | Install or reuse the local AI environment and launch the app installer |
| [native.sh](native.sh) and [setup-ai.sh](setup-ai.sh) | ARM64 interpreter selection, dependency checks and model setup |
| [install.sh](install.sh) and [links.sh](links.sh) | Build, repair, sign and launch the local app bundle |
| [TESTS.md](TESTS.md) | Test history and verification limits |

Use Node.js 24 in the project root. The tests use simulated devices and an echo worker. Build on the target system. The output directory under `dist/` must be new. Move an earlier build aside before rebuilding.

```bash
npm ci
npm test
npm run bundle
node bundle.js --check
```

The last command launches the packaged app in a temporary profile and checks the renderer. The [desktop workflow](.github/workflows/desktop.yml) runs these checks on all three hosts. Download an artifact from a successful run while available, extract the ZIP and, for Windows or macOS, the enclosed tar.gz, and keep the complete directory together. These preview builds lack production signing and notarization. Use the source path if your OS blocks the preview.

For standalone stream and worker checks run the following.

```bash
node test-stream.js && node test-ipc.js
```

For the UI smoke test, install Python Playwright and set `CHROMIUM` to a Chromium executable. The test uses virtual devices and simulated model replies. For example, on a Mac with Chrome installed:

```bash
CHROMIUM="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" python3 smoke.py
```

## How it works

The Electron interface hosts the voice library, soundboard and shortcut controls. Web Audio processes effects and mixes the output. For an AI profile, MooBee sends microphone blocks to a local Python worker over process pipes. The worker resamples the input, runs RVC with RMVPE pitch extraction on MLX and returns converted audio to the mixer.

The integrated voice path runs locally after setup. Discord receives the routed audio when you use it in a call. Model downloads and package installation require network access. Custom icons and voice settings live in the app's user data directory. Downloaded voices and the Python environment live under `~/Library/Application Support/MooBeeAI/v3`.

### Components and credits

- [Electron](https://www.electronjs.org/) and [Apple MLX](https://github.com/ml-explore/mlx) power the desktop interface and local inference.
- [rvc-mlx-realtime](https://github.com/tizee/rvc-mlx-realtime/tree/95a69ae2467738c605762bb5e84e8cdcef09d83d) provides the streaming RVC engine.
- [Applio resources](https://huggingface.co/IAHispano/Applio) supply ContentVec and RMVPE weights. [Nekochu's VCTK collection](https://huggingface.co/Nekochu/RVC-VCTK_Voice-sample) supplies the starter voice checkpoints.
- [BlackHole](https://github.com/ExistentialAudio/BlackHole) routes audio between macOS apps.

Each component and model has its own terms. Review them before use or redistribution.

*Screenshots show the 0.3.2 interface rendered with example devices and model entries. They illustrate the controls and do not represent a live Discord session.*
