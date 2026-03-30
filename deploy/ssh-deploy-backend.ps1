param(
  [string]$RepoUrl,
  [string]$Branch = "main"
)

if (-not $RepoUrl) {
  Write-Host "Usage: .\ssh-deploy-backend.ps1 -RepoUrl <git_repo_url> [-Branch main]"
  exit 1
}

$HostName = "192.168.20.94"
$UserName = "aitec"

$remoteScript = @'
set -euo pipefail

REPO_URL="__REPO_URL__"
BRANCH="__BRANCH__"
APP_ROOT="/opt/sewa-setu-km"
BACKEND_DIR="$APP_ROOT/backend"

sudo apt update
sudo apt install -y git curl nodejs npm
sudo npm install -g pm2

sudo mkdir -p "$APP_ROOT"
sudo chown -R "$USER:$USER" "$APP_ROOT"

if [ ! -d "$APP_ROOT/.git" ]; then
  git clone "$REPO_URL" "$APP_ROOT"
fi

cd "$APP_ROOT"
git fetch --all
if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
  git checkout "$BRANCH"
else
  git checkout -b "$BRANCH" "origin/$BRANCH"
fi
git pull --ff-only origin "$BRANCH"

cd "$BACKEND_DIR"
npm ci

if [ ! -f .env ]; then
  JWT_SECRET_VALUE="$(openssl rand -hex 32)"
  cat > .env <<EOF
NODE_ENV=production
PORT=5000
JWT_SECRET=$JWT_SECRET_VALUE
CORS_ORIGIN=http://192.168.20.95
EOF
fi

mkdir -p uploads

if [ -f "$APP_ROOT/deploy/ecosystem.config.cjs" ]; then
  pm2 start "$APP_ROOT/deploy/ecosystem.config.cjs" --update-env || pm2 restart sewa-setu-backend --update-env
else
  pm2 start index.js --name sewa-setu-backend --update-env
fi

pm2 save

echo "Backend deployment complete"
curl -sS http://127.0.0.1:5000/api/navigation | head -c 300 || true
'@

$remoteScript = $remoteScript.Replace('__REPO_URL__', $RepoUrl).Replace('__BRANCH__', $Branch)

Write-Host "Connecting to $UserName@$HostName ..."
$remoteScript | ssh "$UserName@$HostName" "bash -s"
