# Omidiora Oluwakemi, personal brand website

Static site with a built-in CMS. No frameworks, fast on mobile data, and fully readable by Google.

## Go live (about 10 minutes, free)
1. Create a GitHub repo and upload this folder. Branch must be `main`.
2. On Netlify: Add new site > Import from GitHub. Build settings are picked up from `netlify.toml`.
3. Site settings > Identity > Enable. Then Identity > Services > Enable Git Gateway. Invite yourself by email.
4. Open `yourdomain/admin/` and log in. Edit any text, add testimonials, paste your booking link, email, WhatsApp, LinkedIn and Instagram. Saving rebuilds the site.
5. Connect your own domain, then in the CMS under "Site and SEO" set the live website address. In `admin/config.yml` change `site_url` and `display_url` to match.

## Get found on Google
- Go to Google Search Console, add your domain, and submit `yourdomain/sitemap.xml`.
- Create a free Google Business Profile (service-area business) and link it to the site.
- Use the same name, title and links on Instagram, LinkedIn and TikTok bios, and link to the site.
- Add real testimonials. The Results section appears automatically once one exists.

## Editing without the CMS
All copy lives in `content/site.json`. Run `node build.js` and publish the `dist/` folder.
