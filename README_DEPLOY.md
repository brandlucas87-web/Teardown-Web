# Teardown Web - Netlify Deployment Guide

## Quick Deploy (Static Hosting - Recommended)

This is the simplest approach - no Node.js server needed!

### 1. Push `dist/` folder to GitHub
```bash
cd C:\Program Files (x86)\Steam\steamapps\common\Teardown\td\web\dist
git init
git add .
git commit -m "Teardown Web build"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/seu-repo.git
git push -u origin main
```

### 2. Connect to Netlify
1. Go to [netlify.com](https://netlify.com) → "Add new site" → "Import from Git"
2. Select your repository
3. **Build settings:**
   - **Base directory:** `web/dist` (or just `/` if repo root is dist)
   - **Build command:** `echo 'No build required'`
   - **Publish directory:** `.` (current directory)
4. Click "Deploy site"

### 3. Required: Push `manifest.json` to GitHub
The web version fetches assets from `https://raw.githubusercontent.com/brandlucas87-web/Teardown-Data/main/`

You **must** copy `manifest.json` to the Teardown-Data repo:
```bash
copy manifest.json <path-to-Teardown-Data-repo>\manifest.json
cd <path-to-Teardown-Data-repo>
git add manifest.json
git commit -m "Add asset manifest for web version"
git push
```

---

## Alternative: Node.js Server (Express)

If you need server-side logic, use the Express server:

### Local Development
```bash
cd web/dist
npm install
npm start
# Server runs at http://localhost:8080
```

### Deploy to Netlify Functions
1. Set **Base directory:** `web/dist`
2. **Build command:** `npm install`
3. **Publish directory:** `.`
4. **Functions directory:** `netlify/functions`

The `index.js` exports the Express app for Netlify Functions compatibility.

---

## File Structure
```
dist/
├── index.html          # Main HTML (loads from GitHub)
├── teardown.js         # WASM JS glue
├── teardown.wasm       # WASM binary (~3MB)
├── manifest.json       # Asset manifest (MUST be on GitHub)
├── index.js            # Express server (optional)
├── package.json        # Node dependencies
├── netlify.toml        # Netlify config
├── _redirects          # SPA redirects
├── _headers            # MIME types & CORS
└── netlify/
    └── functions/
        └── td_log.js   # Log endpoint
```

---

## How It Works

1. **index.html** loads from your Netlify URL
2. **Fonts** load directly from GitHub raw URLs
3. **manifest.json** fetches from `github.com/brandlucas87-web/Teardown-Data`
4. **WASM** loads `teardown.js` + `teardown.wasm` from Netlify CDN
5. **Game assets** (scripts, voxels, textures) fetched on-demand from GitHub raw URLs via WASM

---

## Troubleshooting

### "Failed to fetch manifest"
- Ensure `manifest.json` exists in `brandlucas87-web/Teardown-Data` repo on GitHub
- Check browser network tab for 404 on `manifest.json`

### WASM errors
- Verify `teardown.wasm` has correct MIME type (`application/wasm`)
- Check `_headers` or `netlify.toml` is deployed

### CORS errors
- GitHub raw URLs allow CORS by default
- Netlify `_headers` sets `Access-Control-Allow-Origin: *`

### Large file timeout
- `teardown.wasm` is ~3MB - Netlify free tier handles this fine
- For larger builds, enable "Large Media" or use Netlify Functions

---

## Custom Domain
1. Netlify dashboard → Domain settings → Add custom domain
2. Configure DNS (CNAME to `your-site.netlify.app`)
3. HTTPS auto-provisioned via Let's Encrypt

---

## Environment Variables (Optional)
Set in Netlify dashboard → Site settings → Environment variables:
- `GITHUB_RAW_BASE` - Override GitHub raw URL (default: `https://raw.githubusercontent.com/brandlucas87-web/Teardown-Data/main`)