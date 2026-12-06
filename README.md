<div align="center">

# Mohammad Owais — Research Portfolio

**Undergraduate Researcher · Medical Image Analysis · Brain MRI Super-Resolution**

Making medical images sharper without making things up.

[![Live Site](https://img.shields.io/badge/Live-owais--portfolio--web.vercel.app-0d9488?style=for-the-badge&logo=vercel&logoColor=white)](https://owais-portfolio-web.vercel.app)
[![ORCID](https://img.shields.io/badge/ORCID-0009--0005--2319--3284-A6CE39?style=for-the-badge&logo=orcid&logoColor=white)](https://orcid.org/0009-0005-2319-3284)
[![Zenodo](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.23447803-1682D4?style=for-the-badge)](https://doi.org/10.5281/zenodo.23447803)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-FF0055?style=flat-square&logo=framer&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

<img src="docs/preview-title.jpg" alt="Title page of the portfolio, styled like a journal article" width="900" />

</div>

---

## About

This is the source of my personal academic portfolio. Version 2.0 is a full rewrite. The old site focused on animation and web development. This version is about my current research: whether deep-learning super-resolution models can be trusted on medical images.

I'm a final-year **BS Computer Science** student at **Abbottabad University of Science and Technology (AUST)**, Pakistan, graduating in March 2027. I'm looking for **fully-funded MS / research positions** in medical image analysis and computer vision.

## Featured research

> **Degradation-Induced Ranking Reversal in Off-the-Shelf Brain MRI Super-Resolution: A Dual-Cohort, Leakage-Controlled Evaluation**
> Mohammad Owais\*, Muhammad Owais. AUST, Pakistan · Faculty of Systems Design, Tokyo Metropolitan University, Japan
> *Manuscript in preparation for submission to Radiological Physics and Technology (Springer Nature).*

Seven 4× SR methods (bicubic, EDSR, Waifu2x, SwinIR-M, ESRGAN, Real-ESRNet, Real-ESRGAN) with frozen public weights, two public brain-tumor MRI cohorts (1,916 Kaggle + 750 Figshare Cheng slices = 2,666), three degradations (antialiased bicubic, k-space truncation + Rician noise, Gaussian blur + Rician noise) = **42 runs**, **55,986** per-slice metric rows, and ResNet-18 classification under five-fold cluster- or patient-grouped cross-validation.

Head-mask PSNR (dB), Kaggle cohort — the ranking changes with the degradation:

| Method | Bicubic | k-space + Rician | Blur + Rician |
|---|---|---|---|
| Bicubic interpolation | 28.51 | **23.38** | 26.37 |
| EDSR | 31.51 | 21.44 | 26.72 |
| Waifu2x | 30.83 | 21.97 | **26.88** |
| SwinIR-M | **31.72** | 21.23 | 26.50 |
| ESRGAN | 28.13 | 16.64 | 20.80 |
| Real-ESRNet | 27.39 | 22.25 | 26.47 |
| Real-ESRGAN | 24.09 | 20.97 | 24.13 |

<sub>Best PSNR per column in bold. The live site has a cohort × degradation selector with the full PSNR / SSIM / LPIPS / accuracy table for all 42 runs. Every number is generated from `master_cross_degradation_summary.csv` and `results/downstream_5fold/*.json` of the benchmark repository and re-checked by `scripts/verify-results.py`. The Kaggle archive includes JPEG-converted slices originating from Cheng et al., so the two cohorts are not treated as statistically independent.</sub>

🔗 [Code (GitHub)](https://github.com/owaiskhan2501000/Brain-MRI-SR-Benchmark) · [Zenodo archive (concept DOI)](https://doi.org/10.5281/zenodo.23447803) · [Dataset (Kaggle)](https://doi.org/10.34740/KAGGLE/DSV/2645886) · [Dataset (Figshare)](https://figshare.com/articles/dataset/brain_tumor_dataset/1512427)

<div align="center">
<img src="docs/preview-research-dark.jpg" alt="Research section in night mode with the cohort and degradation selector and the results table" width="900" />
</div>

## Design: "The Manuscript"

Most developer portfolios share the same look: dark background, gradient glow, rounded cards. This site is designed like a **typeset journal article** instead, because research is what it is about.

- **Title page hero.** A masthead strip (volume, issue, ORCID), a large serif name, an author/affiliation block, and a plain portrait captioned as *Fig. 0*.
- **Manuscript grid.** Each section has its § number and italic title in the left margin, the text in the middle, and Tufte-style **sidenotes** with red footnote marks on the right.
- **Booktabs Table 1.** The real benchmark results for any of the six cohort × degradation views, set with heavy top and bottom rules and the best value in each column in bold.
- **Interactive Fig. 1.** A hand-drawn SVG of the perception–distortion plane (PSNR against LPIPS). Switching the degradation animates the seven points and shows the ranking reversal; hovering a table row highlights the matching point.
- **Paper and ink palette.** Warm paper, ink-black text, one red-pencil accent and a yellow highlighter mark. Square corners, hairline rules and a subtle paper-grain texture.
- **Typography.** Fraunces (variable serif) for display, IBM Plex Sans for body text and IBM Plex Mono for figure labels.
- **Day and night reading modes.** Night mode is a dark-paper version, not a generic dark theme.
- **Details.** A drop cap on the abstract, references-style manuscript list, tally-bar language levels, a "Cite this page" colophon, and an "Erratum 404" page.

## Features

- **Keyword ticker.** Built with pure CSS keyframes, so it runs on desktop and mobile. It keeps scrolling (more slowly) even when Windows "Animation effects" is switched off, and pauses on hover.
- **Accessible.** Semantic HTML, a skip link, visible focus rings, ARIA labels, and support for reduced motion.
- **SEO.** Metadata API, an auto-generated Open Graph image, JSON-LD `Person` schema, a sitemap, robots.txt and a web manifest.
- **Fast.** Fully static pages, `next/image` (AVIF/WebP), self-hosted fonts, and no video files.
- **Contact form.** Uses Web3Forms with a honeypot field for spam. Without an API key, it opens the visitor's email client instead.
- **All content in one file.** Everything shown on the site lives in `lib/data.ts`.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack, static export-ready) |
| UI | React 19, TypeScript (strict) |
| Styling | Tailwind CSS v4 (CSS-first `@theme` tokens) |
| Animation | [Motion](https://motion.dev) (`motion/react`) |
| Graphics | Hand-built SVG figure + custom brand icons |
| Theming | `next-themes` |
| Fonts | Fraunces, IBM Plex Sans, IBM Plex Mono (via `next/font`) |
| Linting | ESLint 9 flat config + `eslint-config-next` |

## Project structure

```
owais-portfolio-web/
├── app/
│   ├── layout.tsx            # Root layout, fonts, SEO metadata, JSON-LD
│   ├── page.tsx              # Home page — composes all sections
│   ├── globals.css           # Tailwind v4 + design tokens (light/dark)
│   ├── opengraph-image.tsx   # Auto-generated social preview image
│   ├── not-found.tsx         # Custom 404
│   ├── sitemap.ts · robots.ts · manifest.ts
│   └── favicon.ico · apple-icon.png
├── components/
│   ├── navbar.tsx            # Sticky nav, active-section pill, mobile menu
│   ├── footer.tsx
│   ├── theme-provider.tsx · theme-toggle.tsx
│   ├── sections/             # hero · abstract · research · projects · experience · skills · contact
│   └── ui/                   # section (manuscript grid + sidenotes) · reveal · counter · brand-icons
├── lib/
│   ├── data.ts               # ← ALL portfolio content lives here
│   ├── results-v3.ts         # generated: 42 runs + 6 HR oracles from the benchmark repo
│   └── utils.ts
├── scripts/
│   ├── generate-results.py   # benchmark repo → lib/results-v3.ts
│   └── verify-results.py     # independent check of the TS data and headline claims
├── public/
│   ├── Mohammad_Owais_CV.pdf
│   └── profile-hr.webp       # Portrait
├── docs/                     # README screenshots
├── .env.example
└── next.config.ts · tsconfig.json · eslint.config.mjs · postcss.config.mjs
```

## Getting started

**Requirements:** Node.js **≥ 20.9** and npm.

```bash
# 1. Clone
git clone https://github.com/owaiskhan2501000/owais-portfolio-web.git
cd owais-portfolio-web

# 2. Install dependencies
npm install

# 3. (Optional) configure environment variables
cp .env.example .env.local

# 4. Start the dev server → http://localhost:3000
npm run dev
```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server (Turbopack) |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without emitting |

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | No | Turns on direct contact-form submissions. Get a free key at [web3forms.com](https://web3forms.com). If it's missing, the form opens a `mailto:` link instead. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical URL used for SEO, the sitemap and OG images. Default: `https://owais-portfolio-web.vercel.app` |

## Updating content

You don't need to touch any components. Edit **`lib/data.ts`**:

- `profile`: name, role, tagline, contact details, social links
- `about`: abstract paragraphs, keywords/interests, headline stats
- `keywords`: words in the scrolling ticker
- `research`: manuscript details, status, highlights, links (the numeric results come from `lib/results-v3.ts`, see below)
- `projects`, `timeline`, `skills`, `certifications`, `languages`, `references`

To replace the CV, overwrite `public/Mohammad_Owais_CV.pdf`.

### Regenerating and verifying the results

`lib/results-v3.ts` is generated, never typed by hand. Clone the benchmark repository next to this one, then:

```bash
python3 scripts/generate-results.py ../Brain-MRI-SR-Benchmark   # rewrites lib/results-v3.ts
python3 scripts/verify-results.py   ../Brain-MRI-SR-Benchmark   # re-diffs TS vs CSV/JSON, checks 55,986 rows, 2,666 slices and the headline claims
```

Both scripts need Python 3 with `pandas`. The verifier exits non-zero if anything disagrees with the source files.

## Deployment (Vercel)

1. Push to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new). Vercel detects Next.js automatically.
3. Add the environment variables above in **Project → Settings → Environment Variables** (optional).
4. Deploy. Every push to `main` redeploys automatically.

## What changed from v1

### Research content (v2.1: synchronised with benchmark v3)

| Before (benchmark v1) | Now (benchmark v3) |
|---|---|
| 5 methods, 2,000 Kaggle slices | 7 methods, 1,916 Kaggle + 750 Figshare = 2,666 slices |
| Antialiased bicubic only | Bicubic, k-space + Rician, blur + Rician (42 runs) |
| 5 random splits (leaky) | Five-fold grouped CV by cluster ID / patient ID |
| "SwinIR best on every metric" | Ranking reversal under realistic degradation |
| Zenodo v1.0.1 DOI | Concept DOI 10.5281/zenodo.23447803 (always the latest version) |
| Status: under review elsewhere | Manuscript in preparation for submission to Radiological Physics and Technology |

### Site design

| v1 (old) | v2 (this version) |
|---|---|
| A single 840-line `page.tsx` | Modular components plus one content file |
| Positioned as animator / web developer | Positioned as a medical-imaging researcher |
| Clerk authentication (not needed) | Removed. Faster, with no sign-in friction |
| About 40 MB of background videos | Lightweight images and CSS effects |
| Generic "AI-template" look | One-of-a-kind journal-article design |
| Dark mode only | Day and night reading modes |
| Outdated projects and certifications | Current research, FYP, MRI pipeline, RAG system |
| Default create-next-app README | This README |

## Contact

- **Email:** [owaiskhan2501000@gmail.com](mailto:owaiskhan2501000@gmail.com)
- **LinkedIn:** [mohammad-owais-cs-13607ai](https://linkedin.com/in/mohammad-owais-cs-13607ai)
- **ORCID:** [0009-0005-2319-3284](https://orcid.org/0009-0005-2319-3284)
- **GitHub:** [@owaiskhan2501000](https://github.com/owaiskhan2501000)

## License

The **source code** is released under the [MIT License](LICENSE). Feel free to use it as a template for your own portfolio.
Personal content (CV, photo, manuscript details and text) © 2026 Mohammad Owais. Please don't reuse it.

<div align="center"><sub>Typeset in Mianwali, Pakistan</sub></div>
