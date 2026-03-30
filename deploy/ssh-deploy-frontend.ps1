param(
  [string]$RepoUrl,
  [string]$Branch = "main"
)

if (-not $RepoUrl) {
  Write-Host "Usage: .\ssh-deploy-frontend.ps1 -RepoUrl <git_repo_url> [-Branch main]"
  exit 1
}

$HostName = "192.168.20.95"
$UserName = "aitec"

$remoteScript = @'
set -euo pipefail

REPO_URL="__REPO_URL__"
BRANCH="__BRANCH__"
APP_ROOT="/opt/sewa-setu-km"
FRONTEND_DIR="$APP_ROOT/frontend"
WEB_ROOT="/var/www/sewa-setu-frontend"

sudo apt update
sudo apt install -y git curl nodejs npm nginx rsync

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

cd "$FRONTEND_DIR"
npm ci

cat > .env.production <<EOF
VITE_API_URL=http://192.168.20.94:5000
EOF

npm run build

sudo mkdir -p "$WEB_ROOT"
sudo rsync -av --delete dist/ "$WEB_ROOT/"

if [ -f "$APP_ROOT/deploy/nginx-sewa-setu.conf" ]; then
  sudo cp "$APP_ROOT/deploy/nginx-sewa-setu.conf" /etc/nginx/sites-available/sewa-setu
  sudo ln -sf /etc/nginx/sites-available/sewa-setu /etc/nginx/sites-enabled/sewa-setu
  sudo rm -f /etc/nginx/sites-enabled/default
fi

sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx

echo "Frontend deployment complete"
curl -I http://127.0.0.1 | head -n 5 || true
'@

$remoteScript = $remoteScript.Replace('__REPO_URL__', $RepoUrl).Replace('__BRANCH__', $Branch)

Write-Host "Connecting to $UserName@$HostName ..."
$remoteScript | ssh "$UserName@$HostName" "bash -s"
