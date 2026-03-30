# Sewa Setu KM - Production Deployment Runbook

## Target Servers
- Backend (API + DB + uploads): `192.168.20.94` (`DC-Test-AITEC01`)
- Frontend (Vite static build + Nginx): `192.168.20.95` (`DC-Test-AITEC02`)

## 1) Backend server (`192.168.20.94`)

### Install runtime
```bash
sudo apt update
sudo apt install -y nodejs npm
sudo npm install -g pm2
```

### Copy project and install
```bash
sudo mkdir -p /opt/sewa-setu-km
sudo chown -R $USER:$USER /opt/sewa-setu-km
# copy repository content into /opt/sewa-setu-km
cd /opt/sewa-setu-km/backend
npm ci
```

### Configure environment
```bash
cp .env.production.example .env
nano .env
```
Set values:
- `NODE_ENV=production`
- `PORT=5000`
- `JWT_SECRET=<long-random-secret>`
- `CORS_ORIGIN=http://192.168.20.95`

### Start backend with PM2
```bash
mkdir -p /opt/sewa-setu-km/deploy
# copy deploy/ecosystem.config.cjs to /opt/sewa-setu-km/deploy
pm2 start /opt/sewa-setu-km/deploy/ecosystem.config.cjs
pm2 save
pm2 startup
```

### Verify backend
```bash
curl http://127.0.0.1:5000/api/navigation
```

## 2) Frontend server (`192.168.20.95`)

### Install runtime + Nginx
```bash
sudo apt update
sudo apt install -y nodejs npm nginx
```

### Build frontend
```bash
sudo mkdir -p /opt/sewa-setu-km
sudo chown -R $USER:$USER /opt/sewa-setu-km
# copy repository content into /opt/sewa-setu-km
cd /opt/sewa-setu-km/frontend
npm ci
cp .env.production.example .env.production
npm run build
```

### Publish static files
```bash
sudo mkdir -p /var/www/sewa-setu-frontend
sudo rm -rf /var/www/sewa-setu-frontend/*
sudo cp -r dist/* /var/www/sewa-setu-frontend/
```

### Configure Nginx reverse proxy
```bash
sudo cp /opt/sewa-setu-km/deploy/nginx-sewa-setu.conf /etc/nginx/sites-available/sewa-setu
sudo ln -sf /etc/nginx/sites-available/sewa-setu /etc/nginx/sites-enabled/sewa-setu
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx
```

## 3) Network and firewall
Open these paths/ports:
- On `192.168.20.95`: TCP `80` (user access)
- On `192.168.20.94`: TCP `5000` from `192.168.20.95` only

## 4) Go-live checks
- Open `http://192.168.20.95`
- Verify homepage, Success Stories, story detail, and admin login
- Upload an article image/document and confirm download works

## 5) Update release

### Backend update
```bash
cd /opt/sewa-setu-km/backend
git pull
npm ci
pm2 restart sewa-setu-backend
```

### Frontend update
```bash
cd /opt/sewa-setu-km/frontend
git pull
npm ci
npm run build
sudo rm -rf /var/www/sewa-setu-frontend/*
sudo cp -r dist/* /var/www/sewa-setu-frontend/
sudo systemctl reload nginx
```
