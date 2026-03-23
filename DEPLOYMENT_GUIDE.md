# Deployment Guide

## 🚀 Deployment Options

### Option 1: Vercel (Recommended for Next.js)

#### Prerequisites
- GitHub account with repository
- Vercel account (free)

#### Steps

1. **Push to GitHub**
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

2. **Connect to Vercel**
   - Go to https://vercel.com
   - Click "New Project"
   - Select your GitHub repository
   - Click "Import"

3. **Configure Environment Variables**
   - In Vercel dashboard, go to Settings → Environment Variables
   - Add all variables from `.env.local`:
     ```
     MONGODB_URI=mongodb+srv://...
     JWT_SECRET=your-secret-key
     NEXT_PUBLIC_API_URL=https://your-domain.com
     NEXT_PUBLIC_APP_URL=https://your-domain.com
     ```

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app is live at `your-project.vercel.app`

5. **Custom Domain** (Optional)
   - Go to Settings → Domains
   - Add your custom domain
   - Update DNS records as instructed

---

### Option 2: Railway

#### Prerequisites
- Railway account (free tier available)
- GitHub repository

#### Steps

1. **Connect Repository**
   - Go to https://railway.app
   - Click "New Project"
   - Select "Deploy from GitHub"
   - Authorize and select repository

2. **Add Environment Variables**
   - In Railway dashboard, go to Variables
   - Add all `.env.local` variables

3. **Configure Build**
   - Railway auto-detects Next.js
   - Build command: `npm run build`
   - Start command: `npm start`

4. **Deploy**
   - Railway automatically deploys on push
   - Get your domain from the dashboard

---

### Option 3: Render

#### Prerequisites
- Render account
- GitHub repository

#### Steps

1. **Create Web Service**
   - Go to https://render.com
   - Click "New +"
   - Select "Web Service"
   - Connect GitHub repository

2. **Configure**
   - Name: `aircon-shop`
   - Environment: `Node`
   - Build command: `npm install && npm run build`
   - Start command: `npm start`

3. **Add Environment Variables**
   - In Settings, add all variables from `.env.local`

4. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment

---

### Option 4: AWS EC2

#### Prerequisites
- AWS account
- EC2 instance (Ubuntu 20.04 or later)
- SSH access to instance

#### Steps

1. **Connect to Instance**
```bash
ssh -i your-key.pem ubuntu@your-instance-ip
```

2. **Install Dependencies**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Git
sudo apt install -y git

# Install PM2 (process manager)
sudo npm install -g pm2
```

3. **Clone Repository**
```bash
cd /home/ubuntu
git clone <repository-url>
cd aircon-shop
npm install
```

4. **Setup Environment**
```bash
nano .env.local
# Add all environment variables
```

5. **Build & Start**
```bash
npm run build
pm2 start "npm start" --name "aircon-shop"
pm2 startup
pm2 save
```

6. **Setup Nginx Reverse Proxy**
```bash
sudo apt install -y nginx

# Create config
sudo nano /etc/nginx/sites-available/aircon-shop
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and restart:
```bash
sudo ln -s /etc/nginx/sites-available/aircon-shop /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

7. **Setup SSL (HTTPS)**
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

### Option 5: Docker Deployment

#### Prerequisites
- Docker installed
- Docker Hub account (optional)

#### Steps

1. **Create Dockerfile**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

2. **Create .dockerignore**
```
node_modules
.next
.git
.env.local
```

3. **Build Image**
```bash
docker build -t aircon-shop:latest .
```

4. **Run Container**
```bash
docker run -d \
  -p 3000:3000 \
  -e MONGODB_URI="mongodb+srv://..." \
  -e JWT_SECRET="your-secret" \
  --name aircon-shop \
  aircon-shop:latest
```

5. **Push to Docker Hub** (Optional)
```bash
docker tag aircon-shop:latest username/aircon-shop:latest
docker push username/aircon-shop:latest
```

---

## 🗄️ Database Deployment

### MongoDB Atlas (Recommended)

1. **Create Cluster**
   - Go to https://www.mongodb.com/cloud/atlas
   - Create free cluster
   - Configure security

2. **Get Connection String**
   - Click "Connect"
   - Select "Connect your application"
   - Copy connection string
   - Add to `MONGODB_URI` in production

3. **Backup**
   - Enable automatic backups
   - Configure backup frequency

### MySQL on AWS RDS

1. **Create RDS Instance**
   - Go to AWS RDS console
   - Click "Create database"
   - Select MySQL
   - Configure instance

2. **Get Connection Details**
   - Endpoint: `your-db.xxxxx.us-east-1.rds.amazonaws.com`
   - Port: 3306
   - Username: admin
   - Password: (set during creation)

3. **Update Connection String**
```
mysql://admin:password@your-db.xxxxx.us-east-1.rds.amazonaws.com:3306/aircon_shop
```

---

## 🔒 Production Security Checklist

- [ ] Change `JWT_SECRET` to strong random value
- [ ] Enable HTTPS/SSL certificate
- [ ] Set `NODE_ENV=production`
- [ ] Enable CORS properly
- [ ] Add rate limiting
- [ ] Setup firewall rules
- [ ] Enable database backups
- [ ] Setup monitoring & alerts
- [ ] Use environment variables for all secrets
- [ ] Enable CSRF protection
- [ ] Setup logging & error tracking
- [ ] Configure CDN for static files
- [ ] Enable database encryption
- [ ] Setup automated security updates

---

## 📊 Monitoring & Logging

### Vercel Monitoring
- Built-in analytics dashboard
- Real-time logs
- Performance metrics

### AWS CloudWatch
```bash
# View logs
aws logs tail /aws/lambda/aircon-shop --follow
```

### PM2 Monitoring
```bash
# View logs
pm2 logs aircon-shop

# Monitor
pm2 monit
```

### Sentry (Error Tracking)
1. Sign up at https://sentry.io
2. Create project
3. Add to `.env.local`:
```
NEXT_PUBLIC_SENTRY_DSN=your-sentry-dsn
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Install dependencies
        run: npm install
      
      - name: Run linter
        run: npm run lint
      
      - name: Build
        run: npm run build
      
      - name: Deploy to Vercel
        uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

---

## 📈 Performance Optimization

### Image Optimization
- Use Cloudinary for image delivery
- Enable image compression
- Use WebP format

### Caching Strategy
- Enable browser caching
- Use CDN for static files
- Implement Redis caching (optional)

### Database Optimization
- Add indexes to frequently queried fields
- Use connection pooling
- Archive old data

### Code Optimization
- Enable gzip compression
- Minify CSS/JS
- Code splitting
- Lazy loading

---

## 🆘 Troubleshooting Deployment

### Build Fails
```bash
# Clear cache and rebuild
npm run build --verbose
```

### Environment Variables Not Working
- Verify variable names match exactly
- Check for typos
- Restart application after adding variables

### Database Connection Issues
- Verify connection string
- Check IP whitelist
- Ensure database is running
- Check credentials

### Socket.io Not Working
- Verify `NEXT_PUBLIC_APP_URL` is correct
- Check CORS settings
- Ensure WebSocket support enabled

### Memory Issues
- Increase instance size
- Optimize database queries
- Enable caching
- Archive old data

---

## 📞 Support Resources

- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
- MongoDB Docs: https://docs.mongodb.com
- Node.js Docs: https://nodejs.org/docs
- Docker Docs: https://docs.docker.com

---

**Last Updated**: February 2026
