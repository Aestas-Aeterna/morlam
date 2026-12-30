#!/bin/sh
# Installs Morlam for the current user on Linux, macOS or WSL. No sudo.
#   curl -fsSL https://raw.githubusercontent.com/Aestas-Aeterna/morlam/main/install.sh | sh
#   sh install.sh --uninstall
# Program: ~/.local/share/morlam    Command: ~/.local/bin/morlam
set -eu
REPO="${MORLAM_REPO:-Aestas-Aeterna/morlam}"; REF="${MORLAM_REF:-main}"
DIR="${XDG_DATA_HOME:-$HOME/.local/share}/morlam"; BIN="$HOME/.local/bin"
APP="${XDG_DATA_HOME:-$HOME/.local/share}/applications/morlam.desktop"
die() { echo "morlam: $*" >&2; exit 1; }

if [ "${1:-}" = "--uninstall" ]; then
  [ ! -f "$DIR/bin/morlam.mjs" ] || rm -rf "$DIR"
  rm -f "$BIN/morlam" "$APP"; echo "Morlam is removed. Your .morlam files are untouched."; exit 0
fi

command -v node >/dev/null 2>&1 || die "Node.js 18 or newer is needed. Get it from https://nodejs.org or your package manager, then run this again."
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 18 ] || die "Node.js 18 or newer is needed; this is $(node -v)."
command -v npm >/dev/null 2>&1 || die "npm is needed. On Debian or Ubuntu: sudo apt install npm"
command -v tar >/dev/null 2>&1 || die "tar is needed."

if [ -e "$DIR" ] && [ ! -f "$DIR/bin/morlam.mjs" ]; then die "$DIR exists and is not Morlam. Move it away first."; fi
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT INT TERM
echo "Downloading Morlam (most of it is sounds) …"
# MORLAM_TARBALL: a local .tar.gz instead of the download
if [ -n "${MORLAM_TARBALL:-}" ]; then cp "$MORLAM_TARBALL" "$TMP/m.tar.gz"
else curl -fL --progress-bar "https://codeload.github.com/$REPO/tar.gz/$REF" -o "$TMP/m.tar.gz" || die "the download failed."; fi
mkdir "$TMP/m"; tar -xzf "$TMP/m.tar.gz" -C "$TMP/m" --strip-components=1
[ -f "$TMP/m/bin/morlam.mjs" ] || die "the download is not Morlam."
(cd "$TMP/m" && npm ci --omit=dev --no-audit --no-fund --loglevel=error) || die "npm could not get Strudel."
rm -rf "$TMP/m/lessons" "$TMP/m/site" "$TMP/m/desktop" "$TMP/m/.github"
mkdir -p "$BIN" "$(dirname "$DIR")"; rm -rf "$DIR"; mv "$TMP/m" "$DIR"
chmod +x "$DIR/bin/morlam.mjs"; ln -sf "$DIR/bin/morlam.mjs" "$BIN/morlam"
if [ "$(uname -s)" = "Linux" ]; then
  mkdir -p "$(dirname "$APP")"
  printf '[Desktop Entry]\nType=Application\nName=Morlam\nComment=Live coding for Isan music and techno\nExec="%s" studio\nTerminal=true\nCategories=AudioVideo;Audio;Music;\n' "$BIN/morlam" > "$APP"
fi
echo "Morlam $("$BIN/morlam" --version) is installed."
case ":$PATH:" in *":$BIN:"*) echo "Start it with: morlam" ;; *) echo "Start it with: $BIN/morlam"; echo "To type only morlam, add this line to ~/.bashrc or ~/.zshrc:"; echo "  export PATH=\"\$HOME/.local/bin:\$PATH\"" ;; esac
