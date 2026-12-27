# Use a dedicated ARM runtime. The old v3/env can remain Intel.
unset PYTHONPATH PYTHONHOME __PYVENV_LAUNCHER__ VIRTUAL_ENV CONDA_PREFIX MACOSX_DEPLOYMENT_TARGET ARCHFLAGS _PYTHON_HOST_PLATFORM
unset PIP_PLATFORM PIP_ABI PIP_IMPLEMENTATION PIP_PYTHON_VERSION PIP_TARGET PIP_PREFIX PIP_USER
unset UV_PYTHON UV_PYTHON_PLATFORM UV_PYTHON_VERSION UV_PROJECT_ENVIRONMENT
export PYTHONNOUSERSITE=1 PIP_CONFIG_FILE=/dev/null
envdir="$root/env-arm64"
py="$envdir/bin/python"
native_python(){
 [[ -x "$1" ]] && "$1" -I -c 'import platform,sys;sys.exit(0 if platform.machine()=="arm64" and sys.version_info[:2]==(3,12) else 1)' 2>/dev/null
}
if [[ -x "$root/env/bin/python" ]]; then
 "$root/env/bin/python" -I -c 'import platform; print("Previous environment:",platform.machine())' || true
fi
if ! native_python "$py"; then
 if [[ -e "$envdir" || -L "$envdir" ]]; then
  echo "Unexpected existing ARM environment at $envdir. No files replaced."
  exit 1
 fi
 basepy=/opt/homebrew/opt/python@3.12/bin/python3.12
 if ! native_python "$basepy"; then
  mkdir -p "$root/tools"
  fetch https://github.com/astral-sh/uv/releases/download/0.14.0/uv-aarch64-apple-darwin.tar.gz "$root/tools/uv-arm64.tgz" 9f29a3f22aff771cb5695eb5e3f77e359177e6d09ea0278b0aa3928ec6b63fb1
  tar -xzf "$root/tools/uv-arm64.tgz" -C "$root/tools" uv-aarch64-apple-darwin/uv
  uvbin="$root/tools/uv-aarch64-apple-darwin/uv"
  export UV_PYTHON_INSTALL_DIR="$root/tools/python"
  "$uvbin" --no-config python install --no-bin 3.12
  basepy=$("$uvbin" --no-config python find --no-project --managed-python 3.12)
 fi
 native_python "$basepy" || { echo "No native ARM64 CPython 3.12 detected"; exit 1; }
 "$basepy" -I -m venv "$envdir"
fi
native_python "$py" || { echo "ARM64 environment check failed"; exit 1; }
echo PYTHON_ARM64_OK
"$py" -I -m pip install --upgrade pip
"$py" -I -m pip install --only-binary=:all: -r mac-requirements.txt
"$py" -I -m pip check
"$py" -I - <<'PY'
from pip._vendor.packaging.tags import sys_tags
import platform
tags=list(sys_tags())
print("Wheel target",tags[0])
assert platform.machine()=="arm64" and tags[0].platform.endswith("_arm64")
import llvmlite, numba, mlx.core as mx
assert llvmlite.__version__=="0.50.0"
mx.set_default_device(mx.gpu)
a=mx.array([2,3])*2
mx.eval(a)
assert a.tolist()==[4,6]
print("MLX_GPU_OK",mx.default_device(),"llvmlite",llvmlite.__version__)
PY
