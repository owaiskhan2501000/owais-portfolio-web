<div align="center">

# Mohammad Owais — Research Portfolio

**Undergraduate Researcher · Medical Image Analysis · Brain MRI Super-Resolution**

Making medical images sharper without making things up.

[![Live Site](https://img.shields.io/badge/Live-owais--portfolio--web.vercel.app-0d9488?style=for-the-badge&logo=vercel&logoColor=white)](https://owais-portfolio-web.vercel.app)
[![ORCID](https://img.shields.io/badge/ORCID-0009--0005--2319--3284-A6CE39?style=for-the-badge&logo=orcid&logoColor=white)](https://orcid.org/0009-0005-2319-3284)
[![Zenodo](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25512778-1682D4?style=for-the-badge)](https://doi.org/10.5281/zenodo.25512778)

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

> **Degradation-Induced Ranking Reversal in Off-the-Shelf Brain MRI Super-Resolution: Sampling-Grid Alignment, Held-Out SNR Crossover Prediction, and Lesion-Level Task Impact**
> Mohammad Owais\*, Muhammad Owais. AUST, Pakistan · Faculty of Systems Design, Tokyo Metropolitan University, Japan
> *Submitted to Discover Computer Vision (Springer Nature), 2026.*

Twelve frozen 4× super-resolution checkpoints and bicubic interpolation, evaluated on **750** contrast-enhanced T1 slices from **212** patients (Figshare), with seven of the methods replicated on **150** IXI subjects. Three degradations: antialiased bicubic, grid-aligned k-space truncation + Rician noise, and Gaussian blur + Rician noise. The patient is the unit of analysis.

Head-mask PSNR (dB), Figshare, per-patient means, noise level 5 in the two noisy arms:

| Method | Bicubic | Aligned k-space + Rician | Blur + Rician |
|---|---|---|---|
| Bicubic interpolation | 30.72 | 29.87 | 28.26 |
| RRDB-PSNR | **34.02** | 27.43 | 28.35 |
| SwinIR-M | 33.88 | 27.00 | 28.03 |
| SwinIR-S | 33.87 | 27.39 | 28.33 |
| EDSR | 33.71 | 27.52 | 28.33 |
| Waifu2x | 33.03 | 28.49 | 28.58 |
| BSRNet | 31.02 | **30.07** | **29.47** |
| ESRGAN | 29.95 | 18.74 | 21.45 |
| SwinIR-M real-SR (PSNR) | 29.29 | 28.43 | 28.61 |
| Real-ESRNet | 29.01 | 27.90 | 27.86 |
| BSRGAN | 27.38 | 27.47 | 27.69 |
| SwinIR-M real-SR (GAN) | 25.26 | 24.50 | 24.74 |
| Real-ESRGAN | 25.25 | 25.02 | 25.32 |

Three hypotheses, reported with their limits:

- **Ranking reversal (H1): supported.** EDSR and SwinIR-M gain 2.99 and 3.16 dB over interpolation on clean inputs, then lose 2.35 and 2.87 dB under aligned k-space degradation (0.60 and 0.90 dB on IXI).
- **Predictable crossover (H2): within a cohort only.** A two-parameter noise-gain model classified crossover events with 87–92% accuracy on 152 held-out patients, but 65–68% on IXI without recalibration. The error model itself fails in 61 of 78 cells.
- **Task relevance (H3): classification yes, segmentation partly.** In the k-space arm, retraining on interpolated images raised Dice from 0.593 to 0.651 (high-resolution reference 0.695) and accuracy from 73.6% to 87.3% (reference 89.0%), across 210 trained task models.

<sub>The numbers in the figures and tables are generated from the benchmark repository (v4.0.0) by `scripts/generate-results.py` and re-checked by `scripts/verify-results.py`. v4.0.0 supersedes the v3 results: see [ERRATA.md](https://github.com/owaiskhan2501000/Brain-MRI-SR-Benchmark/blob/main/ERRATA.md).</sub>

🔗 [Code (GitHub)](https://github.com/owaiskhan2501000/Brain-MRI-SR-Benchmark) · [Zenodo v4.0.0](https://doi.org/10.5281/zenodo.25512778) · [Dataset (Figshare)](https://doi.org/10.6084/m9.figshare.1512427) · [Dataset (IXI)](https://brain-development.org/ixi-dataset/)

<div align="center">
<img src="docs/preview-research-dark.jpg" alt="Research section in night mode: the noise-sweep figure with observed and predicted error curves" width="900" />
</div>

## Design: "The Manuscript"

Most developer portfolios share the same look: dark background, gradient glow, rounded cards. This site is designed like a **typeset journal article** instead, because research is what it is about.

- **Title page hero.** A masthead strip (volume, issue, ORCID), a large serif name, an author/affiliation block, and a plain portrait captioned as *Fig. 0*.
- **Manuscript grid.** Each section has its § number and italic title in the left margin, the text in the middle, and Tufte-style **sidenotes** with red footnote marks on the right.
- **Fig. 1 and Table 1.** Choose a cohort and a degradation: a dot plot shows how far each network moves relative to plain interpolation, and a booktabs table lists PSNR, SSIM, LPIPS, confidence intervals and tumour-region differences.
- **Fig. 2 and Table 2.** A hand-drawn SVG of error against noise level, observed and predicted, for any method against interpolation, followed by the held-out crossover scores.
- **Fig. 3.** Segmentation Dice and classification accuracy before and after retraining on the degraded domain.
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
- **Content in one place.** Profile and research text live in `lib/data.ts`; figure and table captions sit next to their figures in `components/research/`.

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
│   ├── research/             # fidelity (Fig. 1, Table 1) · sweep (Fig. 2, Table 2) · tasks (Fig. 3)
│   └── ui/                   # section (manuscript grid + sidenotes) · segmented · reveal · counter · brand-icons
├── lib/
│   ├── data.ts               # ← profile, research and CV-style content
│   ├── results-v4.ts         # generated from the benchmark repo (do not edit)
│   └── utils.ts
├── scripts/
│   ├── generate-results.py   # benchmark repo → lib/results-v4.ts
│   └── verify-results.py     # independent check of the data and headline claims
├── cv/                       # LaTeX source and photo of the CV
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

Most changes only need **`lib/data.ts`**. Some figure captions and section text are written inside `components/`, so search there too when a research number changes.

- `profile`: name, role, tagline, contact details, social links
- `about`: abstract paragraphs, keywords/interests, headline stats
- `keywords`: words in the scrolling ticker
- `research`: title, summary, hypotheses, highlights, limitations, links (the numeric results come from `lib/results-v4.ts`, see below)
- `journal` and `manuscriptStatus`: where the paper stands. When it changes, update these two, then the CV and this README
- `projects`, `timeline`, `skills`, `certifications`, `languages`, `references`

### Updating the CV

The CV is typeset from `cv/Mohammad_Owais_CV.tex` using the `curve` class, with its style in `cv/settings.sty` and the portrait in `cv/photo.png`. It needs TeX Live with `curve`, `cochineal`, `cabin`, `inconsolata` (`zi4`), `fontawesome5`, `simpleicons` and `biblatex`:

```bash
cd cv
pdflatex Mohammad_Owais_CV.tex
pdflatex Mohammad_Owais_CV.tex   # second pass settles the layout
cp Mohammad_Owais_CV.pdf ../public/
```

### Regenerating and verifying the results

`lib/results-v4.ts` is generated, never typed by hand. Clone the benchmark repository next to this one, then:

```bash
python3 scripts/generate-results.py ../Brain-MRI-SR-Benchmark   # rewrites lib/results-v4.ts
python3 scripts/verify-results.py   ../Brain-MRI-SR-Benchmark   # recomputes from per-patient and per-slice files
```

Both scripts need Python 3 with `pandas` (the verifier also uses `numpy`). The verifier exits non-zero if anything disagrees with the source files.

## Deployment (Vercel)

1. Push to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new). Vercel detects Next.js automatically.
3. Add the environment variables above in **Project → Settings → Environment Variables** (optional).
4. Deploy. Every push to `main` redeploys automatically.

## What changed from v1

### Research content (synchronised with benchmark v4.0.0)

| Before (benchmark v3) | Now (benchmark v4.0.0) |
|---|---|
| 7 methods | 12 frozen checkpoints + bicubic interpolation |
| Kaggle + Figshare treated as two cohorts | Figshare (primary) + IXI; Kaggle overlaps Figshare and is not a second cohort |
| k-space simulation offset by 1.5 pixels | Sampling grid aligned (below 0.05 pixel) |
| One-seed classification | Segmentation and classification, patient-grouped folds, three seeds |
| Manuscript in preparation | Submitted to Discover Computer Vision |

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
