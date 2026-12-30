# Offday-Mumbai 

Source code for [Riri’s Events](https://riris-project.pages.dev/).

## Website
- `site/index.html`: Public event page.
- `site/admin.html`: Event studio for checkout settings, sticker uploads and other customization.
- `site/_worker.js`: Cloudflare Pages API and booking administration.
- `site/`: Deployment-ready HTML, JavaScript, styles, fonts, artwork and licenses.

## Deployment
The live website uses the existing Cloudflare Pages project `riris-project`. Its deployment directory is `site`; no build step is required. Keep the existing `DB` D1 database binding and `ADMIN_PASSWORD` secret on Cloudflare.

The repository contains the website source, not the production database, saved event configuration, payment records, guest information, or admin credentials. Never commit secret values. Changes made in the website's Admin panel are stored separately in D1 and do not require a new Git commit.
