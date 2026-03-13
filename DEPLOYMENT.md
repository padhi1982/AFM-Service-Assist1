# GitHub Pages Deployment Instructions

## Quick Start - Enable GitHub Pages

### Method 1: Automatic GitHub Pages (Recommended)

1. Go to your repository settings:
   - Navigate to: https://github.com/padhi1982/AFM-Service-Assist1/settings/pages

2. Configure Pages settings:
   - **Source**: "Deploy from a branch"
   - **Branch**: `main`
   - **Folder**: `/ (root)` (deploys from the root of the repository)
   
3. Save and wait for deployment (usually 1-2 minutes)

4. Your site will be available at:
   - https://padhi1982.github.io/AFM-Service-Assist1/

### Method 2: Manual Deployment with gh-pages Branch

If you prefer using a separate `gh-pages` branch:

```bash
# From the project root
git subtree push --prefix dist origin gh-pages
```

Then in GitHub settings:
- **Source**: "Deploy from a branch"
- **Branch**: `gh-pages`
- **Folder**: `/ (root)`

### Method 3: GitHub Actions (CI/CD)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

## Verify the Deployment

After enabling GitHub Pages:

1. Check deployment status at: https://github.com/padhi1982/AFM-Service-Assist1/deployments

2. Visit your live site: https://padhi1982.github.io/AFM-Service-Assist1/

3. Check browser console for any errors (F12 → Console tab)

## Troubleshooting

### Issue: 404 Page Not Found
- **Cause**: Base path mismatch
- **Solution**: Already fixed in `vite.config.ts` with `base: '/AFM-Service-Assist1/'`

### Issue: Assets Not Loading
- **Cause**: Incorrect base path
- **Solution**: Verify `vite.config.ts` has correct base path

### Issue: Build Fails
- **Cause**: Node version or dependency issues
- **Solution**: Run `npm install --force` and `npm run build` locally first

### Issue: Site Shows Old Content
- **Cause**: Browser cache
- **Solution**: Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)

## Local Testing

To test the build locally before deploying:

```bash
# Build the project
npm run build

# Preview the build
npm run preview
```

Then open: http://localhost:4173

## Build Configuration

- **Build Tool**: Vite v5.4.21
- **Base Path**: `/AFM-Service-Assist1/`
- **Output Directory**: `dist/`
- **Node Requirement**: v18+

## File Structure

```
dist/
├── index.html              # Entry point
├── assets/
│   ├── index-*.css         # Compiled styles
│   ├── index-*.js          # Main application bundle
│   ├── index.es-*.js       # ES modules
│   ├── html2canvas-*.js    # PDF export library
│   └── purify.es-*.js      # HTML sanitization
```

## Support

For issues:
1. Check the browser console for errors
2. Verify all assets load (Network tab in DevTools)
3. Check GitHub Actions workflow logs (if using CI/CD)
4. Review [Vite deployment guide](https://vitejs.dev/guide/static-deploy.html)

---

**Status**: Ready for deployment  
**Date**: 2026-03-13  
**Repository**: https://github.com/padhi1982/AFM-Service-Assist1
