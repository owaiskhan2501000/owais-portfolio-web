/**
 * ─────────────────────────────────────────────────────────────
 *  Single source of truth for all portfolio content.
 *  Update this file to change anything shown on the website.
 * ─────────────────────────────────────────────────────────────
 */

import { fidelityRows, lesionRows, type ArmId, type CohortId, type FidelityRow, type ModelId } from "./results-v4";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://owais-portfolio-web.vercel.app";

export const profile = {
  name: "Mohammad Owais",
  role: "Undergraduate Researcher",
  headline: "Medical Image Analysis · Brain MRI Super-Resolution · Computer Vision",
  tagline:
    "I study when deep super-resolution models can be trusted on medical scans: measuring fidelity, lesion-level detail and downstream task impact under reproducible protocols.",
  location: "Mianwali, Pakistan",
  email: "owaiskhan2501000@gmail.com",
  phone: "+92 314 6981530",
  cv: "/Mohammad_Owais_CV.pdf",
  photo: "/profile-hr.webp",
  status: "Open to fully-funded MS / research opportunities · 2027",
  socials: {
    github: "https://github.com/owaiskhan2501000",
    linkedin: "https://linkedin.com/in/mohammad-owais-cs-13607ai",
    orcid: "https://orcid.org/0009-0005-2319-3284",
    zenodo: "https://doi.org/10.5281/zenodo.25512778",
  },
} as const;

export const about = {
  paragraphs: [
    "I'm a final-year BS Computer Science student at Abbottabad University of Science and Technology (AUST), working at the intersection of deep learning and medical imaging.",
    "My recent work, a first-author study with a co-author at the Faculty of Systems Design, Tokyo Metropolitan University, tests whether off-the-shelf super-resolution networks keep their ranking on brain MRI once a sampling-grid error is removed. They do not: EDSR and SwinIR gain about 3 dB over bicubic interpolation on clean inputs, then fall 2.4 to 2.9 dB below it under k-space truncation with Rician noise. The study also asks whether that change can be predicted, and what it costs for lesion segmentation and tumour classification.",
    "I care about reproducibility, including correcting my own results: version 4 of the benchmark supersedes an earlier release, and ships its notebooks, tables, SHA-256 pins, verification scripts and an archived DOI.",
  ],
  interests: [
    "Brain MRI super-resolution",
    "Degradation mismatch & ranking reversal",
    "Sampling-grid alignment",
    "Patient-level, leakage-aware evaluation",
    "Lesion-level fidelity",
    "Downstream diagnostic utility",
    "3D state-space models (Mamba / SSMs)",
    "Anatomy-aware reconstruction",
  ],
  // Checked by scripts/verify-results.py against the v4.0.0 repository tables.
  stats: [
    { value: 212, suffix: "", label: "Patients, primary cohort (750 slices)" },
    { value: 150, suffix: "", label: "IXI subjects for replication" },
    { value: 13, suffix: "", label: "×4 methods (12 networks + bicubic)" },
    { value: 210, suffix: "", label: "Task models trained (5 folds × 3 seeds)" },
  ],
};

/* ─────────────── Featured research ─────────────── */

export type { ArmId, CohortId, ModelId };

export type Family = "Interpolation" | "CNN" | "GAN" | "Transformer";

/** blind = trained on randomised blur/noise/compression; loss "adv" = adversarial. */
export const modelMeta: Record<ModelId, { label: string; family: Family; training: string }> = {
  Bicubic: { label: "Bicubic", family: "Interpolation", training: "none" },
  RRDB_PSNR: { label: "RRDB-PSNR", family: "CNN", training: "bicubic · L1" },
  SwinIR: { label: "SwinIR-M", family: "Transformer", training: "bicubic · L1" },
  SwinIR_S: { label: "SwinIR-S", family: "Transformer", training: "bicubic · L1" },
  EDSR: { label: "EDSR", family: "CNN", training: "bicubic · L1" },
  Waifu2x: { label: "Waifu2x", family: "CNN", training: "non-blind · pixel" },
  BSRNet: { label: "BSRNet", family: "CNN", training: "blind · L1" },
  ESRGAN: { label: "ESRGAN", family: "GAN", training: "bicubic · adv." },
  SwinIR_M_real_PSNR: { label: "SwinIR-M real", family: "Transformer", training: "blind · L1" },
  RealESRNet: { label: "Real-ESRNet", family: "CNN", training: "blind · L1" },
  BSRGAN: { label: "BSRGAN", family: "GAN", training: "blind · adv." },
  SwinIR_M_real_GAN: { label: "SwinIR-M real-GAN", family: "GAN", training: "blind · adv." },
  RealESRGAN: { label: "Real-ESRGAN", family: "GAN", training: "blind · adv." },
};

export const cohortMeta: Record<CohortId, { label: string; short: string; unit: string; detail: string }> = {
  figshare: { label: "Figshare (primary)", short: "Figshare · 212 patients", unit: "patient", detail: "212 patients, 750 contrast-enhanced T1 slices with tumour masks" },
  ixi: { label: "IXI (replication)", short: "IXI · 150 subjects", unit: "subject", detail: "150 subjects, 300 T1 slices, nominally healthy" },
};

export const armMeta: Record<ArmId, { label: string; short: string; blurb: string }> = {
  bicubic: { label: "Antialiased bicubic, noise-free", short: "Clean bicubic", blurb: "4× antialiased bicubic downsampling" },
  kspace: { label: "Aligned k-space truncation + Rician noise", short: "k-space + Rician", blurb: "grid-aligned central k-space truncation, Rician noise σ = 5" },
  blur: { label: "Gaussian blur + Rician noise", short: "Blur + Rician", blurb: "7×7 Gaussian blur (σ = 1.6), 4× bicubic resize, Rician noise σ = 5" },
};

export const cohortOrder: CohortId[] = ["figshare", "ixi"];
export const armOrder: ArmId[] = ["bicubic", "kspace", "blur"];

export type SRResult = FidelityRow & { method: string; family: Family; training: string; tumour: number | null };

/** All methods of one cohort × degradation view (numbers from lib/results-v4.ts). */
export function getView(cohort: CohortId, arm: ArmId): SRResult[] {
  return fidelityRows
    .filter((r) => r.cohort === cohort && r.arm === arm)
    .map((r) => ({
      ...r,
      method: modelMeta[r.model].label,
      family: modelMeta[r.model].family,
      training: modelMeta[r.model].training,
      // tumour masks exist for the Figshare cohort only
      tumour: cohort === "figshare" ? (lesionRows.find((l) => l.arm === arm && l.model === r.model)?.tumour ?? null) : null,
    }));
}

/** Name of the best model per metric in a view. */
export function bestOf(view: SRResult[]) {
  return {
    psnr: view.reduce((a, b) => (b.psnr > a.psnr ? b : a)).model,
    ssim: view.reduce((a, b) => (b.ssim > a.ssim ? b : a)).model,
    lpips: view.reduce((a, b) => (b.lpips < a.lpips ? b : a)).model,
  };
}

export const journal = "Discover Computer Vision (Springer Nature)";
export const manuscriptStatus = `Submitted to ${journal}, 2026.`;

export const research = {
  title:
    "Degradation-Induced Ranking Reversal in Off-the-Shelf Brain MRI Super-Resolution: Sampling-Grid Alignment, Held-Out SNR Crossover Prediction, and Lesion-Level Task Impact",
  short: "Degradation-Induced Ranking Reversal in Brain MRI Super-Resolution",
  authors: "Mohammad Owais*, Muhammad Owais",
  affiliations:
    "Abbottabad University of Science and Technology, Pakistan · Faculty of Systems Design, Tokyo Metropolitan University, Japan",
  venue: journal,
  venueUrl: "https://link.springer.com/journal/44584",
  status: manuscriptStatus,
  period: "Jun 2026 – Present",
  role: "First & Corresponding Author",
  summary:
    "Twelve frozen 4× super-resolution checkpoints and bicubic interpolation, evaluated on brain MRI under clean bicubic, grid-aligned k-space and Gaussian blur degradation. The patient is the unit of analysis, IXI provides an independent replication, a two-parameter noise model is frozen before held-out scoring, and segmentation and classification are tested in three training regimes.",
  hypotheses: [
    {
      id: "H1",
      question: "Does the ranking reversal survive sampling-grid alignment?",
      verdict: "Supported",
      answer:
        "Yes. With the shift below 0.05 px, all five non-blind distortion-oriented checkpoints exceed interpolation on clean inputs and fall below it under k-space truncation with noise.",
    },
    {
      id: "H2",
      question: "Can the noise level at which two methods cross be predicted?",
      verdict: "Within a cohort only",
      answer:
        "Crossover events: 87–92% accuracy on 152 held-out Figshare patients, 65–68% on IXI without recalibration. The error model itself fails for most blind and adversarial checkpoints.",
    },
    {
      id: "H3",
      question: "Is the loss in downstream tasks recovered by retraining?",
      verdict: "Classification yes, segmentation partly",
      answer:
        "Retraining on interpolated low-resolution images recovers 57–64% of the Dice gap and brings accuracy within 0.7–1.7 points of the high-resolution reference.",
    },
  ],
  highlights: [
    "EDSR and SwinIR-M gain +2.99 and +3.16 dB over interpolation on clean inputs, then lose 2.35 and 2.87 dB under aligned k-space truncation at an in-mask SNR near 14. The loss replicates on IXI (−0.60 and −0.90 dB).",
    "On Figshare, all five matched pretraining contrasts change sign in the noisy k-space arm; the four adversarial-loss contrasts stay negative in every arm. BSRNet is the only learned checkpoint above interpolation in all three arms.",
    "The reversal holds inside the tumour: in the k-space arm EDSR is 2.44 dB and SwinIR-M 3.28 dB below interpolation there. A bicubic-trained GAN (ESRGAN) should not be applied to noisy MRI at all.",
    "In the k-space arm, training on interpolated images raises Dice from 0.593 to 0.651 (high-resolution reference 0.695) and classification accuracy from 73.6% to 87.3% (reference 89.0%).",
  ],
  limitations: [
    "Degradation is simulated on reconstructed magnitude images, with one noise realisation per slice.",
    "4× and 2-D only; lesion-level and task results come from a single tumour source.",
    "Matched contrasts compare public checkpoints, so they are not controlled ablations.",
    "No claim of diagnostic benefit or clinical safety.",
  ],
  correction:
    "Version 4 supersedes my earlier v3 release, which had a 1.5-pixel offset in the k-space degradation, treated a Kaggle collection that largely overlaps Figshare as a second cohort, and rested classifier claims on one seed. The v3 numbers should not be cited.",
  links: {
    code: "https://github.com/owaiskhan2501000/Brain-MRI-SR-Benchmark",
    zenodoVersion: "https://doi.org/10.5281/zenodo.25512778",
    errata: "https://github.com/owaiskhan2501000/Brain-MRI-SR-Benchmark/blob/main/ERRATA.md",
    datasetFigshare: "https://doi.org/10.6084/m9.figshare.1512427",
    datasetIxi: "https://brain-development.org/ixi-dataset/",
  },
};

/* ─────────────── Publications ─────────────── */

export const publications = [
  {
    year: "2026",
    authors: "Owais, Mohammad*, & Owais, Muhammad.",
    title: research.title,
    venue: research.venue,
    status: research.status,
    links: [
      { label: "Journal", href: research.venueUrl },
      { label: "Code", href: research.links.code },
      { label: "Errata (v3)", href: research.links.errata },
    ],
  },
  {
    year: "2026",
    authors: "Owais, Mohammad, & Owais, Muhammad.",
    title: "Brain-MRI-SR-Benchmark v4.0.0: sampling-grid-aligned, patient-level evaluation of off-the-shelf brain MRI super-resolution",
    venue: "Zenodo",
    status: "Archived software and result tables · MIT License",
    links: [{ label: "doi:10.5281/zenodo.25512778", href: research.links.zenodoVersion }],
  },
];

/* ─────────────── Projects ─────────────── */

export const projects = [
  {
    title: "PixelLift: AI Image and Video Upscaler",
    badge: "BS Final Year Project",
    period: "May 2026 – Present",
    description:
      "A Next.js web app for Real-ESRGAN image upscaling and video upscaling up to 4K. The browser connects to a FastAPI server on the user's own Google Colab GPU through a Cloudflare quick tunnel, so files never pass through PixelLift servers.",
    points: ["Tiled FP16 inference with out-of-memory fallback", "Direct FFmpeg piping that keeps source audio", "Supervised by Ms. Naveeda Bibi"],
    tags: ["Next.js", "TypeScript", "FastAPI", "PyTorch", "Real-ESRGAN", "FFmpeg"],
    icon: "video",
    featured: true,
    href: "https://github.com/owaiskhan2501000/pixellift",
  },
  {
    title: "Brain MRI Preprocessing Pipeline",
    badge: "Medical Imaging",
    period: "Aug 2026 – Sep 2026",
    description:
      "Preprocessing workflows for volumetric MRI in NIfTI format: canonical RAS re-orientation, N4 bias-field correction, foreground head-mask segmentation and 64×64×64 voxel patch extraction for 3D models.",
    points: ["Canonical RAS orientation", "N4 bias-field correction", "3D patch extraction"],
    tags: ["Python", "NiBabel", "SimpleITK", "NumPy"],
    icon: "brain",
    href: "https://github.com/owaiskhan2501000/3D-BrainMRI-Volumetric-Pipeline",
  },
  {
    title: "Multimodal Retrieval-Augmented Generation",
    badge: "LLM / RAG",
    period: "Apr 2026 – May 2026",
    description:
      "An audio/video transcription and retrieval pipeline: Whisper transcribes media, FAISS indexes the content, and GPT-OSS 20B (served by Groq) performs summarization and question answering over the indexed material.",
    points: ["Whisper speech-to-text", "FAISS vector search", "GPT-OSS 20B Q&A + summaries"],
    tags: ["Python", "LangChain", "FAISS", "Whisper", "GPT-OSS 20B"],
    icon: "layers",
    href: "https://github.com/owaiskhan2501000/Enterprise-AI-Audio-Video-Analyzer",
  },
  {
    title: "Brain-MRI-SR-Benchmark (Open Source)",
    badge: "MIT License · v4.0.0",
    period: "2026",
    description:
      "Code, run summaries, tables and figures behind my manuscript: five Colab notebooks (alignment fix, overlap audit and IXI replication, checkpoint grid, SNR crossover, lesion-level tasks), SHA-256 provenance for data, checkpoints and folds, and scripts that verify the shipped results.",
    points: ["Registration test for SR benchmarks", "Patient-level statistics + provenance pins", "v4.0.0 DOI: 10.5281/zenodo.25512778"],
    tags: ["Reproducibility", "Jupyter", "Zenodo", "Statistics"],
    icon: "database",
    featured: true,
    href: "https://github.com/owaiskhan2501000/Brain-MRI-SR-Benchmark",
  },
] as const;

/* ─────────────── Experience & education ─────────────── */

export const timeline = [
  {
    period: "Jun 2026 – Present",
    title: "Undergraduate Researcher — First & Corresponding Author",
    org: "In collaboration with Faculty of Systems Design, Tokyo Metropolitan University, Japan",
    description:
      "Ran the experiments and curated the data and code for a patient-level benchmark of 13 super-resolution methods on brain MRI, with IXI replication, held-out crossover prediction and lesion-level tasks. " + manuscriptStatus,
    kind: "research",
  },
  {
    period: "May 2026 – Present",
    title: "BS Final Year Project — PixelLift, AI Image & Video Upscaler",
    org: "Supervisor: Ms. Naveeda Bibi, AUST",
    description: "Real-ESRGAN-based upscaling for images and video with GPU-aware tiling and FFmpeg encoding.",
    kind: "project",
  },
  {
    period: "2023 – Expected Mar 2027",
    title: "BS Computer Science (8th Semester)",
    org: "Abbottabad University of Science and Technology (AUST), Pakistan",
    description:
      "Coursework: Artificial Intelligence, Digital Image Processing, Linear Algebra, Probability & Statistics, DSA, Design & Analysis of Algorithms, Fundamentals of Data Mining.",
    kind: "education",
  },
] as const;

/* ─────────────── Skills ─────────────── */

export const skills = [
  { group: "Programming", icon: "code", items: ["Python", "C++", "SQL", "TypeScript", "JavaScript"] },
  {
    group: "Deep Learning & Vision",
    icon: "cpu",
    items: ["PyTorch", "Torchvision", "timm", "OpenCV", "EDSR", "SwinIR", "BSRGAN", "Real-ESRGAN", "ESRGAN", "Waifu2x", "U-Net", "ResNet-18"],
  },
  {
    group: "Medical Image Processing",
    icon: "scan",
    items: ["NiBabel", "SimpleITK", "scikit-image", "NIfTI volumes", "RAS orientation", "N4 bias correction", "Head-mask segmentation", "3D patches"],
  },
  {
    group: "Evaluation & Statistics",
    icon: "flask",
    items: ["Patient-level bootstrap", "Wilcoxon + Holm", "McNemar tests", "Grouped cross-validation", "PSNR / SSIM / LPIPS", "Dice / HD95"],
  },
  {
    group: "Tools & Reproducibility",
    icon: "flask",
    items: ["Git / GitHub", "Zenodo", "LaTeX", "Google Colab (CUDA/T4)", "FFmpeg", "VS Code"],
  },
  {
    group: "LLMs & Web",
    icon: "layers",
    items: ["LangChain", "FAISS", "Whisper", "GPT-OSS 20B", "React", "Next.js"],
  },
] as const;

/* ─────────────── Certifications ─────────────── */

export const certifications = [
  { year: "2026", name: "Deep Learning Specialization", issuer: "DeepLearning.AI · Coursera" },
  { year: "2026", name: "Generative Adversarial Networks (GANs) Specialization", issuer: "DeepLearning.AI · Coursera" },
  { year: "2025", name: "Introduction to Computer Vision and Image Processing", issuer: "IBM · Coursera" },
  { year: "2024", name: "Python for Data Science, AI & Development", issuer: "IBM · Coursera" },
] as const;

/* ─────────────── Languages ─────────────── */

export const languages = [
  { name: "English", level: "Professional", detail: "Medium of instruction; university-issued English Proficiency Certificate (AUST)", value: 90 },
  { name: "Urdu", level: "Native", detail: "Mother tongue", value: 100 },
  { name: "Japanese", level: "Beginner", detail: "Hiragana, Katakana & basic JLPT N5 expressions", value: 20 },
] as const;

/* ─────────────── References ─────────────── */

export const references = [
  {
    name: "Ms. Naveeda Bibi",
    role: "BS Final Year Project Supervisor",
    title: "Assistant Professor, Department of Computer Science, AUST",
    email: "khan_jadun@yahoo.com",
  },
  {
    name: "Dr. Asim Shahzad",
    role: "Assistant Professor, Department of Computer Science, AUST",
    title: "Assistant Professor, Department of Computer Science, AUST",
    email: "asimshahzad@aust.edu.pk",
  },
] as const;

export const navItems = [
  { id: "abstract", label: "Abstract" },
  { id: "research", label: "Research" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Methods" },
  { id: "contact", label: "Correspondence" },
] as const;

/** Paper-style keywords shown in the scrolling ticker */
export const keywords = [
  "Brain MRI",
  "Super-resolution",
  "Off-the-shelf evaluation",
  "Degradation mismatch",
  "Ranking reversal",
  "Sampling-grid alignment",
  "k-space truncation",
  "Rician noise",
  "SNR crossover",
  "Lesion-level fidelity",
  "Tumour segmentation",
  "Patient-level bootstrap",
  "Dataset leakage audit",
  "SwinIR",
  "EDSR",
  "BSRGAN",
  "Real-ESRGAN",
  "U-Net",
  "LPIPS",
  "IXI",
  "NIfTI",
  "Reproducibility",
] as const;
