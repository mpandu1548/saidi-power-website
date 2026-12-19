#!/usr/bin/env bash
set -eo pipefail
root=saidi-power
major=22
revision=${SSH_ORIGINAL_COMMAND:-}
[[ "$revision" =~ ^[0-9a-f]{40}$ ]] || exit 2
cd "$HOME/$root"
source "$HOME/nodevenv/$root/$major/bin/activate"
set -u
git fetch origin main
if [[ $(git rev-parse origin/main) != "$revision" ]]; then
  echo "A newer commit is on main. Skipping this deployment."
  exit 0
fi
git diff --quiet && git diff --cached --quiet || { echo "Tracked files have local changes"; exit 1; }
previous=$(git rev-parse HEAD)
restart() {
  printf "%s" "$(git rev-parse HEAD)" > .revision
  # LiteSpeed can leave a worker serving the old revision after restart.txt.
  # Capture existing application workers only, then recheck before SIGTERM.
  local proc
  local workers=()
  for proc in /proc/[0-9]*; do
    if [[ $(readlink "$proc/cwd") == "$PWD" ]] && grep -q '^lsnode:' "$proc/comm"; then
      workers+=("$proc")
    fi
  done
  cloudlinux-selector restart --json --interpreter nodejs --user "$(id -un)" --app-root "$root/"
  for proc in "${workers[@]}"; do
    if [[ $(readlink "$proc/cwd") == "$PWD" ]] && grep -q '^lsnode:' "$proc/comm"; then
      kill -TERM "${proc##*/}" || true
    fi
  done
}
install_dependencies() {
  # CloudLinux manages node_modules as a symlink into the virtual environment.
  npm install --omit=dev --no-audit --no-fund --no-save
}
rollback() {
  trap - ERR
  echo "Deployment failed. Restoring previous checkout."
  git switch --detach "$previous"
  install_dependencies
  restart
  exit 1
}
trap rollback ERR
git switch --detach "$revision"
install_dependencies
restart
for attempt in {1..12}; do
  if curl -fsS --max-time 8 --resolve saidipower.com.np:80:182.93.80.120 \
    http://saidipower.com.np/healthz | grep -Fq "\"revision\":\"$revision\""; then
    exit 0
  fi
  sleep 5
done
rollback
