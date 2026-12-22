# Personal Resume & Bio-Data Website

A responsive, multi-page personal website featuring a structured **Resume / CV**, formal **Bio-Data**, filterable **Projects**, and validated **Contact** page — built with semantic **HTML5**, modern **CSS3** (including a dedicated A4 print stylesheet), **JavaScript**, and **jQuery**.

## Project Structure

```text
Web_1/
├── index.html          # Home overview, quick stats, and navigation cards
├── resume.html         # Curriculum Vitae: timeline, filterable skills, print/PDF support
├── biodata.html        # Formal Bio-Data: definition lists, tables, declaration & .txt export
├── projects.html       # Filterable & searchable project cards with accessible modal
├── contact.html        # Contact card, jQuery-validated form & FAQ accordion
├── css/
│   ├── styles.css      # Design system, light/dark themes, responsive layout
│   └── print.css       # Clean A4 print layout for Resume and Bio-Data
├── js/
│   └── main.js         # jQuery interactivity (+ minimal offline fallback)
└── README.md
```

## Key Features

- **Semantic HTML5**: Uses `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`, `<address>`, `<time>`, `<figure>`/`<figcaption>`, `<dl>`/`<dt>`/`<dd>`, `<table>`/`<caption>`, `<details>`/`<summary>`, and accessible form/modal ARIA attributes.
- **Responsive CSS3 + Themes**: CSS custom properties, Grid/Flexbox layouts, mobile navigation drawer, and persistent light/dark mode (`localStorage`).
- **Print-Ready Output**: Dedicated `css/print.css` removes UI chrome so both `resume.html` and `biodata.html` export cleanly to A4 PDF via `Print / Save PDF`.
- **jQuery & JavaScript Interactivity**:
  - Active page highlighting & sticky Table of Contents scrollspy
  - Animated skill progress bars and category filtering on `resume.html`
  - Collapsible Resume sections (`Hide` / `Show`)
  - Live search, category filtering, and modal detail viewer on `projects.html`
  - Client-side contact form validation with character counter on `contact.html`
  - One-click email copy with toast notifications and `.txt` Bio-Data download
  - Graceful minimal fallback if opened offline without jQuery CDN access

## How to Personalize

This website is configured for **Kousalya J** (B.E. CSE, 5th Semester, Government Engineering College, Hassan, Class of 2028) with placeholders left for details that should not be invented or published privately:

1. Search for `[Add` across the HTML files to fill in optional public details (email, GitHub/LinkedIn URLs, CGPA, prior schooling, skill self-rating `data-level="0–100"`, CertiChain details/repo link, certifications, achievements, languages, strengths, and hobbies).
2. Keep private information (date of birth, home address, family details) off public pages unless submitting privately.
3. Update `data-copy="your-email@example.com"` in `index.html` and `contact.html` once you choose a public email.
4. To remove the top notice banner, delete the `<div class="sample-banner">...</div>` block from each HTML file.
5. (Optional) To add a real photo on `biodata.html` or `index.html`, place an image inside an `images/` folder and replace the placeholder `<svg>` with an `<img>` tag.

## Preview Locally

You can simply double-click `index.html` to open it in any browser, or run a lightweight local server:

```bash
# Using Node.js
npx --yes serve .

# Or using Python
python -m http.server 8000
```

## Hosting on a Cloud Platform

Because this is a pure static website (no build step required), you can host it for free on any of these cloud platforms:

### Option 1: GitHub Pages (Free & Beginner-Friendly)
1. Create a new public repository on [GitHub](https://github.com/new) (e.g., `resume-website`).
2. Push this folder:
   ```bash
   git init
   git add .
   git commit -m "Initial resume and bio-data website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
5. Your live URL will appear in 1–2 minutes at `https://<your-username>.github.io/<repo-name>/`.

### Option 2: Netlify (Instant Drag-and-Drop or CLI)
- **Drag-and-drop**: Sign in at [Netlify Drop](https://app.netlify.com/drop) and drag the `Web_1` folder into the browser window for an instant HTTPS URL.
- **Git / CLI**: Connect your GitHub repo on Netlify, leave the build command blank, and set the publish directory to `.`.
- **Bonus**: To make the contact form receive real emails on Netlify, add `data-netlify="true"` to `<form id="contact-form">` in `contact.html`.

### Option 3: Vercel (Fast Global CDN)
1. Push your project to GitHub.
2. Sign in at [Vercel](https://vercel.com/new), import your repository, and click **Deploy** (no build command or framework preset required).
3. Or deploy from your terminal:
   ```bash
   npx vercel --prod
   ```
