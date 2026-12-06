/**
 * ─────────────────────────────────────────────────────────────
 *  Single source of truth for all portfolio content.
 *  Update this file to change anything shown on the website.
 * ─────────────────────────────────────────────────────────────
 */

import { v3Hr, v3Rows, type CohortId, type DegradationId, type ModelId } from "./results-v3";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://owais-portfolio-web.vercel.app";

export const profile = {
  name: "Mohammad Owais",
  role: "Undergraduate Researcher",
  headline: "Medical Image Analysis · Brain MRI Super-Resolution · Computer Vision",
  tagline:
    "I study when deep super-resolution models can be trusted on medical scans — measuring fidelity, hallucination and real diagnostic utility under reproducible protocols.",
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
    zenodo: "https://doi.org/10.5281/zenodo.23447803",
  },
} as const;

export const about = {
  paragraphs: [
    "I'm a final-year BS Computer Science student at Abbottabad University of Science and Technology (AUST), working at the intersection of deep learning and medical imaging.",
    "My recent work — first-authored in collaboration with the Faculty of Systems Design, Tokyo Metropolitan University — benchmarks seven off-the-shelf super-resolution models (interpolation, CNN, GAN and Transformer) on two public brain-tumor MRI cohorts without fine-tuning. Rankings obtained under clean bicubic downsampling do not survive MR-style degradation: SwinIR leads on bicubic input, yet it falls below EDSR under k-space truncation and blur with Rician noise, and below plain bicubic interpolation under k-space truncation.",
    "I care deeply about reproducibility: every result I publish ships with open code, deduplicated dataset manifests, per-slice metrics and an archived DOI.",
  ],
  interests: [
    "Brain MRI super-resolution",
    "Degradation mismatch & ranking reversal",
    "Leakage-controlled evaluation",
    "Perception–distortion trade-off",
    "Hallucination & structural fidelity",
    "Downstream diagnostic utility",
    "3D state-space models (Mamba / SSMs)",
    "Anatomy-aware reconstruction",
  ],
  // All four figures are verified by scripts/verify-results.py against the v3 repository files.
  stats: [
    { value: 2666, suffix: "", label: "MRI slices (1,916 + 750)" },
    { value: 7, suffix: "", label: "SR models compared" },
    { value: 42, suffix: "", label: "Runs: 2 cohorts × 3 degradations × 7 models" },
    { value: 55986, suffix: "", label: "Per-slice metric rows released" },
  ],
};

/* ─────────────── Featured research ─────────────── */

export type { CohortId, DegradationId, ModelId };

export const modelMeta: Record<ModelId, { label: string; type: "Interpolation" | "CNN" | "GAN" | "Transformer"; pretrain: string }> = {
  Bicubic: { label: "Bicubic", type: "Interpolation", pretrain: "none" },
  EDSR: { label: "EDSR", type: "CNN", pretrain: "bicubic + L1" },
  Waifu2x: { label: "Waifu2x", type: "CNN", pretrain: "pixel loss" },
  SwinIR: { label: "SwinIR-M", type: "Transformer", pretrain: "bicubic + L1" },
  ESRGAN: { label: "ESRGAN", type: "GAN", pretrain: "bicubic + GAN" },
  RealESRNet: { label: "Real-ESRNet", type: "CNN", pretrain: "blind + L1" },
  RealESRGAN: { label: "Real-ESRGAN", type: "GAN", pretrain: "blind + GAN" },
};

export const cohortMeta: Record<CohortId, { label: string; short: string; n: number; groups: string; groupLabel: string }> = {
  kaggle: { label: "Kaggle composite", short: "Kaggle", n: 1916, groups: "1,584 pHash clusters", groupLabel: "cluster_id" },
  figshare: { label: "Figshare Cheng", short: "Figshare", n: 750, groups: "212 patients", groupLabel: "patient ID" },
};

export const degradationMeta: Record<DegradationId, { label: string; short: string; blurb: string }> = {
  bicubic: { label: "Antialiased bicubic", short: "Bicubic", blurb: "clean 4\u00d7 antialiased bicubic downsampling" },
  kspace_rician: { label: "k-space truncation + Rician noise", short: "k-space + Rician", blurb: "central 1/4 \u00d7 1/4 k-space retained, Rician noise \u03c3 = 5.0" },
  blur_rician: { label: "Gaussian blur + Rician noise", short: "Blur + Rician", blurb: "Gaussian blur \u03c3 = 1.6, 4\u00d7 decimation, Rician noise \u03c3 = 5.0" },
};

export const cohortOrder: CohortId[] = ["kaggle", "figshare"];
export const degradationOrder: DegradationId[] = ["bicubic", "kspace_rician", "blur_rician"];
export const modelOrder: ModelId[] = ["Bicubic", "EDSR", "Waifu2x", "SwinIR", "ESRGAN", "RealESRNet", "RealESRGAN"];

export type SRResult = {
  model: ModelId;
  method: string;
  type: "Interpolation" | "CNN" | "GAN" | "Transformer";
  psnr: number; // head-mask PSNR (dB)
  ssim: number; // head-mask SSIM
  lpips: number; // full-frame LPIPS
  acc: number; // 5-fold grouped ResNet-18 accuracy, mean (%)
  accSd: number;
  delta: number; // \u0394 PSNR vs plain bicubic interpolation in the same run (dB)
};

/** The seven results of one cohort \u00d7 degradation view (all numbers from lib/results-v3.ts). */
export function getView(cohort: CohortId, degradation: DegradationId): SRResult[] {
  const rows = v3Rows.filter((r) => r.cohort === cohort && r.degradation === degradation);
  const base = rows.find((r) => r.model === "Bicubic")!.psnr;
  return modelOrder.map((m) => {
    const r = rows.find((x) => x.model === m)!;
    return {
      model: m,
      method: modelMeta[m].label,
      type: modelMeta[m].type,
      psnr: r.psnr,
      ssim: r.ssim,
      lpips: r.lpips,
      acc: r.acc,
      accSd: r.accSd,
      delta: r.psnr - base,
    };
  });
}

export function getHrAccuracy(cohort: CohortId, degradation: DegradationId): { acc: number; sd: number } {
  const h = v3Hr.find((x) => x.cohort === cohort && x.degradation === degradation)!;
  return { acc: h.acc, sd: h.sd };
}

/** Name of the best model per metric in a view (ties are impossible at the stored precision). */
export function bestOf(view: SRResult[]) {
  const top = (k: "psnr" | "ssim" | "acc", dir: 1 | -1 = 1) => view.reduce((a, b) => (dir * (b[k] - a[k]) > 0 ? b : a)).model;
  return {
    psnr: top("psnr"),
    ssim: top("ssim"),
    lpips: view.reduce((a, b) => (b.lpips < a.lpips ? b : a)).model,
    // best *learned* model on downstream accuracy (plain bicubic interpolation is the reference, not a candidate)
    acc: view.filter((r) => r.model !== "Bicubic").reduce((a, b) => (b.acc > a.acc ? b : a)).model,
  };
}

export const manuscriptStatus = "Manuscript in preparation for submission to Radiological Physics and Technology (Springer Nature).";

export const research = {
  title: "Degradation-Induced Ranking Reversal in Off-the-Shelf Brain MRI Super-Resolution: A Dual-Cohort, Leakage-Controlled Evaluation",
  short: "Degradation-Induced Ranking Reversal in Brain MRI Super-Resolution",
  authors: "Mohammad Owais*, Muhammad Owais",
  affiliations:
    "Abbottabad University of Science and Technology, Pakistan \u00b7 Faculty of Systems Design, Tokyo Metropolitan University, Japan",
  venue: "Radiological Physics and Technology (Springer Nature)",
  venueUrl: "https://link.springer.com/journal/12194",
  status: manuscriptStatus,
  period: "Jun 2026 \u2013 Present",
  role: "First & Corresponding Author",
  summary:
    "Seven 4\u00d7 single-image SR methods (bicubic interpolation, EDSR, Waifu2x, SwinIR-M, ESRGAN, Real-ESRNet and Real-ESRGAN) were evaluated with frozen, public weights on two public brain-tumor MRI cohorts \u2014 1,916 deduplicated Kaggle slices (1,584 pHash clusters) and 750 Figshare Cheng T1-CE slices (212 patients) \u2014 under three degradations: antialiased bicubic, k-space truncation with Rician noise, and Gaussian blur with Rician noise (42 runs). Fidelity is scored inside a head mask (PSNR/SSIM) with full-frame LPIPS, paired bootstrap CIs and Wilcoxon tests, and a ResNet-18 classifier under five-fold cluster- or patient-grouped cross-validation with zero leakage.",
  highlights: [
    "Under clean bicubic downsampling SwinIR-M ranks first on both cohorts (31.72 and 33.80 dB head-mask PSNR) and Real-ESRGAN last (24.09 and 25.29 dB).",
    "Under k-space + Rician and blur + Rician the ranking reverses in a metric-dependent way: SwinIR-M falls 0.20\u20130.29 dB below EDSR, plain bicubic interpolation has the highest PSNR under k-space truncation on both cohorts, and ESRGAN collapses (down to 16.64 dB and 43.33% accuracy).",
    "Real-ESRNet leads SSIM in all four realistic runs yet trails bicubic in classification, while Real-ESRGAN has the highest downstream accuracy among learned models (81.67\u201390.26%).",
    "Pretraining\u2013degradation alignment (up to a 9.18 dB swing) and loss objective (+1.28 to +3.77 dB) outweigh the CNN-versus-Transformer backbone choice; every number is reproducible from the public repository.",
  ],
  links: {
    code: "https://github.com/owaiskhan2501000/Brain-MRI-SR-Benchmark",
    zenodo: "https://doi.org/10.5281/zenodo.23447803",
    dataset: "https://doi.org/10.34740/KAGGLE/DSV/2645886",
    datasetFigshare: "https://figshare.com/articles/dataset/brain_tumor_dataset/1512427",
  },
  tags: ["PyTorch", "SwinIR", "EDSR", "ESRGAN", "Real-ESRGAN", "Waifu2x", "ResNet-18", "LPIPS", "Wilcoxon", "k-space", "Rician noise"],
};

/* \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 Publications \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

export const publications = [
  {
    year: "2026",
    authors: "Owais, Mohammad*, & Owais, Muhammad.",
    title: research.title,
    venue: research.venue,
    status: research.status,
    links: [
      { label: "Target journal", href: research.venueUrl },
      { label: "Code", href: research.links.code },
      { label: "Zenodo", href: research.links.zenodo },
    ],
  },
];

/* ─────────────── Projects ─────────────── */

export const projects = [
  {
    title: "Neural Image & Video Super-Resolution Engine",
    badge: "BS Final Year Project",
    period: "May 2026 – Present",
    description:
      "An image and video upscaling pipeline built on Real-ESRGAN. Spatial tiling and batching keep GPU memory in check during inference, and an FFmpeg-based stage decodes, reconstructs and re-encodes video at a constant output frame rate.",
    points: ["Spatial tiling + batching for low-VRAM GPUs", "FFmpeg frame pipeline with constant FPS", "Supervised by Ms. Naveeda Bibi"],
    tags: ["Python", "PyTorch", "Real-ESRGAN", "FFmpeg", "CUDA"],
    icon: "video",
    featured: true,
  },
  {
    title: "Brain MRI Preprocessing Pipeline",
    badge: "Medical Imaging",
    period: "Aug 2026 – Sep 2026",
    description:
      "Preprocessing workflows for volumetric MRI in NIfTI format: canonical RAS re-orientation, N4 bias-field correction, foreground head-mask segmentation and 64×64×64 voxel patch extraction for 3D models.",
    points: ["Canonical RAS orientation", "N4 bias-field correction", "3D patch extraction"],
    tags: ["Python", "PyTorch", "NiBabel", "SimpleITK"],
    icon: "brain",
  },
  {
    title: "Multimodal Retrieval-Augmented Generation",
    badge: "LLM / RAG",
    period: "Apr 2026 – May 2026",
    description:
      "An audio/video transcription and retrieval pipeline: Whisper transcribes media, FAISS indexes the content, and Llama 3.1 performs summarization and question answering over the indexed material.",
    points: ["Whisper speech-to-text", "FAISS vector search", "Llama 3.1 Q&A + summaries"],
    tags: ["Python", "LangChain", "FAISS", "Whisper", "Llama 3.1"],
    icon: "layers",
  },
  {
    title: "Brain-MRI-SR-Benchmark (Open Source)",
    badge: "MIT License",
    period: "2026",
    description:
      "The complete end-to-end evaluation pipeline behind my manuscript: the v3 master notebook, deduplicated cohort manifests with dedup reports, 55,986 per-slice metric rows, the 42-run summary table, grouped five-fold classification results and factorial statistics — archived on Zenodo.",
    points: ["SR_Master_Pipeline_v3.ipynb", "Clean manifests + dedup reports", "Concept DOI: 10.5281/zenodo.23447803"],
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
      "Designed and executed a reproducible, leakage-controlled benchmark of seven SR methods across two brain tumor MRI cohorts and three degradation regimes (42 runs); manuscript in preparation for submission to Radiological Physics and Technology (Springer Nature).",
    kind: "research",
  },
  {
    period: "May 2026 – Present",
    title: "BS Final Year Project — Neural Image & Video SR Engine",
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
    items: ["PyTorch", "Torchvision", "timm", "OpenCV", "EDSR", "SwinIR", "Real-ESRGAN", "ESRGAN", "Waifu2x", "ResNet-18"],
  },
  {
    group: "Medical Image Processing",
    icon: "scan",
    items: ["NiBabel", "SimpleITK", "scikit-image", "NIfTI volumes", "RAS orientation", "N4 bias correction", "Head-mask segmentation", "3D patches"],
  },
  {
    group: "Tools & Reproducibility",
    icon: "flask",
    items: ["Git / GitHub", "Zenodo", "LaTeX", "Google Colab (CUDA/T4)", "FFmpeg", "VS Code"],
  },
  {
    group: "LLMs & Web",
    icon: "layers",
    items: ["LangChain", "FAISS", "Whisper", "Llama 3.1", "React", "Next.js"],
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
    email: "naveedabibi@aust.edu.pk",
  },
  {
    name: "Dr. Gohar Zaman",
    role: "Department Coordinator & Course Instructor (Data Mining)",
    title: "Assistant Professor, Department of Computer Science, AUST",
    email: "goharzaman@aust.edu.pk",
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
  "Leakage control",
  "k-space truncation",
  "Rician noise",
  "Transformer",
  "Perception–distortion trade-off",
  "Hallucination",
  "Medical image analysis",
  "SwinIR",
  "EDSR",
  "Real-ESRGAN",
  "Waifu2x",
  "ResNet-18",
  "LPIPS",
  "Grouped cross-validation",
  "Wilcoxon signed-rank",
  "NIfTI",
  "Reproducibility",
] as const;
