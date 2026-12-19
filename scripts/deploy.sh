#!/usr/bin/env bash
set -eo pipefail
root=$1
major=$2
revision=$3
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
  cloudlinux-selector restart --json --interpreter nodejs --user "$(id -un)" --app-root "$root/"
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
  if curl -fsS --max-time 8 https://saidipower.com.np/healthz | grep -q '"status":"ok"' &&
     curl -fsS --max-time 8 https://saidipower.com.np/ | grep -q 'Saidi Khola'; then
    exit 0
  fi
  sleep 5
done
rollback
