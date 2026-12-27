# 0.3.0 preview verification

- Real MLX CPU inference on Linux with synthetic input at 48 kHz. VCTK-F returned four nonzero finite blocks (peak 0.447, 21–29 seconds per 200 ms block). VCTK-M returned a nonzero finite block (peak 0.604, about 27 seconds). These measurements are far too slow for calls on this CPU. The Mac build explicitly selects the MLX GPU and reruns both tests. Performance on Apple Silicon is unknown.
- Chromium fake audio and simulated model responses passed for all 24 effects, switching two AI slot assignments, returning to Clean, mic mute and stream continuity.
- Node tests passed for controller IPC using an echo subprocess, cancellation, stale block rejection and silence before inference.
- Mac arm64 Python 3.12 wheel resolution checked for macOS 27. Native install, Metal speed, subjective voice quality, global keys and live Discord output remain unverified.

## 0.3.1 installer checks

Resolved 37 pinned dependencies against macOS 27 ARM64 and Python 3.12 wheel tags. Verified the uv macOS ARM64 archive digest, tested rejection of an incompatible interpreter and reran worker and audio stream unit tests. Mac GPU and installer execution still need hardware verification.

## 0.3.2 source upload

The archive passed the Node audio stream and worker IPC tests, shell and JavaScript syntax checks, and the Chromium smoke test with fake audio devices and simulated model responses. Native macOS execution and real Discord audio are separate hardware checks.
