import type { EvidenceLevel } from "./types";

export const PROJECT = {
  title: "Mixed-Precision Visual Shift",
  subtitle: "How should a vision-language model spend its limited memory when images become darker or blurrier?",
  heroHeadline: "What happens when a vision-language model has less memory and the world becomes harder to see?",
  heroBody:
    "A vision-language model looks at an image and answers a question about it. We divide one model into three major components and store supported weights in either FP16 or NF4. We then test whether the best memory allocation for clean images is still the best allocation when the same images become darker or blurrier.",
  coreQuestion:
    "Does a precision configuration selected on clean development images transfer to corrupted test images under the same memory limit?",
} as const;

/** Reproducibility fingerprint. Use null for anything not loaded — never invent hashes. */
export const FINGERPRINT = {
  modelId: "HuggingFaceTB/SmolVLM2-2.2B-Instruct",
  modelRevision: "482adb537c021c86670beed01cd58990d01e72e4",
  seed: 590,
  packages: {
    Transformers: "4.52.4",
    Accelerate: "1.15.0",
    bitsandbytes: "0.50.2",
    SentencePiece: "0.2.2",
    num2words: "0.5.14",
  },
  gpu: "NVIDIA Tesla T4 for the measured audit and pilot",
  batchSize: 1,
  quantization: "NF4 storage, FP16 compute, double quantization disabled",
  parserId: "strict-single-token-v2",
  protocolHash: null as string | null,
  manifestHash: null as string | null,
  runtimeSignature: null as string | null,
} as const;

export type MilestoneId = "M0" | "M1" | "M2" | "M3" | "M4" | "M5";

export interface Milestone {
  id: MilestoneId;
  title: string;
  status: string;
  evidence: EvidenceLevel;
  items: string[];
}

export const MILESTONES: readonly Milestone[] = [
  { id: "M0", title: "Environment and access", status: "Completed", evidence: "measured",
    items: ["Reproducible Python environment", "CUDA/T4 environment", "Model revision resolved", "Dataset access established"] },
  { id: "M1", title: "Model and quantization audit", status: "Completed", evidence: "measured",
    items: ["Eight candidates audited", "Realized quantization verified", "Weight storage measured", "Synthetic inference completed", "T4 reproduction exact"] },
  { id: "M2", title: "Data and corruption pipeline", status: "Implemented and real-data validated for the core artifacts", evidence: "measured",
    items: ["Normalized records", "Group-disjoint manifests", "Leakage validation", "Deterministic corruption generation", "Human answerability review"] },
  { id: "M3", title: "Pilot and protocol freeze", status: "Pilot completed for CelebA; core settings frozen for the current run", evidence: "measured",
    items: ["Strict prompting and parsing", "Resumable cache", "Throughput measured", "Memory measured", "Final sweep started"] },
  { id: "M4", title: "Selection and statistical analysis", status: "Implemented and unit-tested, awaiting complete predictions", evidence: "in_progress",
    items: ["Memory-cap eligibility", "Clean/target/mixed selection", "Paired test comparison", "Cluster bootstrap", "Selection stability"] },
  { id: "M5", title: "Full experiments and report", status: "In progress", evidence: "in_progress",
    items: ["Complete all candidate predictions", "Verify identical coverage", "Run one report per target condition", "Produce final tables and plots", "Write findings and limitations"] },
];

export interface SafetyCheck {
  title: string;
  risk: string;
  detection: string;
  module: string;
}

export const SAFETY_CHECKS: readonly SafetyCheck[] = [
  { title: "Same immutable model checkpoint for every candidate", risk: "Candidates could differ because of a different model version, not precision.", detection: "The pinned model revision is recorded and compared for every candidate load.", module: "src/mpvs/model.py" },
  { title: "Every candidate reconstructed independently", risk: "Converting one quantized model into another could carry over rounding errors.", detection: "Each candidate loads a fresh copy of the original checkpoint before quantization.", module: "src/mpvs/quantization.py" },
  { title: "Actual quantization state audited", risk: "A requested NF4 label may not match what was actually stored.", detection: "Every supported module's realized dtype and quantization state is inspected and compared with the request.", module: "src/mpvs/quantization.py" },
  { title: "No duplicate effective configurations", risk: "Two candidate names could secretly be the same model.", detection: "An effective configuration signature is computed; duplicates are rejected.", module: "src/mpvs/quantization.py" },
  { title: "Unique storage counted without double-counting", risk: "Shared or tied tensors could be counted twice, inflating memory.", detection: "Storage is deduplicated by underlying storage identity before summing.", module: "src/mpvs/memory.py" },
  { title: "Pilot/development/test groups disjoint", risk: "The same person or image could appear in both selection and evaluation data.", detection: "Splits are assigned per group and validated for overlap.", module: "src/mpvs/splits.py" },
  { title: "Same image checksum cannot cross splits", risk: "Duplicate files under different names could leak across splits.", detection: "Image checksums are compared across all splits.", module: "src/mpvs/splits.py" },
  { title: "Every base question has every expected condition", risk: "Missing variants would make conditions incomparable.", detection: "The manifest is checked for complete question × condition coverage.", module: "src/mpvs/data/manifests.py" },
  { title: "Corruptions deterministic", risk: "Re-running could produce different pixels and different answers.", detection: "Each corruption has a deterministic signature; identical inputs produce identical pixels.", module: "src/mpvs/corruptions.py" },
  { title: "Human answerability review model-independent", risk: "Reviewers could be influenced by whether the model was right.", detection: "Review happens without model outputs and before final scoring.", module: "notebooks/m2_celeba_colab_temp.ipynb" },
  { title: "Test accuracy never used for selection", risk: "Choosing on test data would overstate how well a choice generalizes.", detection: "Selection functions accept only development predictions.", module: "src/mpvs/selection.py" },
  { title: "Same eligible candidate set at each cap", risk: "Strategies could be compared over different candidate pools.", detection: "Eligibility is computed once per cap from measured bytes and shared by all strategies.", module: "src/mpvs/selection.py" },
  { title: "Same development budget across candidates", risk: "A candidate with more development data could look more reliable.", detection: "Every candidate is scored on the identical development variant set.", module: "src/mpvs/selection.py" },
  { title: "Invalid answers count as incorrect", risk: "Dropping unparseable answers would flatter weaker candidates.", detection: "The metric treats invalid outputs as wrong and reports their rate.", module: "src/mpvs/metrics.py" },
  { title: "Infrastructure failures remain separate", risk: "A GPU crash could be mistaken for a wrong model answer.", detection: "Failures are recorded separately and must be rerun or reported.", module: "src/mpvs/inference.py" },
  { title: "Cache keys include reproducibility metadata", risk: "A stale cached prediction could be reused for a different setup.", detection: "Cache keys bind candidate, model, processor, image, corruption, prompt, decoding, and manifest.", module: "src/mpvs/cache.py" },
  { title: "All candidates must cover identical variants", risk: "Comparisons over different items would not be paired.", detection: "Analysis is blocked until coverage is identical for every candidate.", module: "src/mpvs/analysis.py" },
  { title: "Test comparisons are paired", risk: "Treating results as independent ignores that the same items were answered.", detection: "Δ is computed on matched items for both selected candidates.", module: "src/mpvs/bootstrap.py" },
  { title: "Bootstrap resamples whole groups", risk: "Resampling single questions would understate uncertainty.", detection: "Whole identity or image groups are resampled, with repeats preserved.", module: "src/mpvs/bootstrap.py" },
  { title: "Null or negative results are retained", risk: "Reporting only positive findings would bias conclusions.", detection: "One report is produced per target condition regardless of outcome.", module: "src/mpvs/analysis.py" },
];

export interface CodeFile {
  path: string;
  group: string;
  summary: string;
}

export const CODE_MAP: readonly CodeFile[] = [
  { group: "Model and quantization", path: "src/mpvs/model.py", summary: "Checkpoint loading, processor loading, device resolution, smoke inference" },
  { group: "Model and quantization", path: "src/mpvs/quantization.py", summary: "Candidate definitions, component classification, actual quantization audit, effective signatures" },
  { group: "Model and quantization", path: "src/mpvs/memory.py", summary: "Unique tensor-storage and quantization-metadata accounting" },
  { group: "M2 data", path: "src/mpvs/data/pope.py", summary: "POPE normalization" },
  { group: "M2 data", path: "src/mpvs/data/celeba.py", summary: "CelebA normalization" },
  { group: "M2 data", path: "src/mpvs/data/manifests.py", summary: "Canonical JSONL, hashes, and atomic manifest writes" },
  { group: "M2 data", path: "src/mpvs/splits.py", summary: "Group-disjoint deterministic splits and leakage checks" },
  { group: "M2 data", path: "src/mpvs/corruptions.py", summary: "Deterministic darkness and Gaussian blur" },
  { group: "M3 inference", path: "src/mpvs/prompting.py", summary: "Fixed prompt, decoding, and strict answer parser" },
  { group: "M3 inference", path: "src/mpvs/cache.py", summary: "Prediction cache keys and atomic/resumable storage" },
  { group: "M3 inference", path: "src/mpvs/inference.py", summary: "Image preparation, model generation, counters, and resume behavior" },
  { group: "M3 inference", path: "src/mpvs/run_cli.py", summary: "M3 runner and M4 analysis CLI" },
  { group: "M4 analysis", path: "src/mpvs/selection.py", summary: "Eligibility, selection strategies, mixtures, tie-breaking, and Δ" },
  { group: "M4 analysis", path: "src/mpvs/metrics.py", summary: "Accuracy and invalid-answer accounting" },
  { group: "M4 analysis", path: "src/mpvs/bootstrap.py", summary: "Paired cluster bootstrap and selection stability" },
  { group: "M4 analysis", path: "src/mpvs/analysis.py", summary: "Coverage validation and final report assembly" },
  { group: "Notebooks and runners", path: "notebooks/m1_colab_cuda_nf4.ipynb", summary: "M1 CUDA/NF4 audit" },
  { group: "Notebooks and runners", path: "notebooks/m2_celeba_colab_temp.ipynb", summary: "CelebA artifact preparation and review" },
  { group: "Notebooks and runners", path: "notebooks/mpvs_final_colab.ipynb", summary: "Final Colab pipeline joining validated M2 artifacts with M3/M4" },
  { group: "Notebooks and runners", path: "seawulf/", summary: "University-cluster execution and verification helpers" },
];

export const LIMITATIONS: readonly string[] = [
  "One primary VLM does not establish behavior for all VLMs.",
  "CelebA attributes and POPE object questions represent different task types.",
  "The connector contains only one supported linear module.",
  "Corruption strength is resolution-dependent.",
  "Human answerability decisions contain judgment.",
  "Colab availability and timeouts affect execution logistics.",
  "Weight memory is different from peak inference memory.",
  "Pilot results are not final results.",
  "Confidence intervals may be wide.",
  "Candidate selection may be unstable across development samples.",
  "A null or negative Δ is possible.",
  "The study evaluates pretrained inference; it does not train or fine-tune the model.",
  "The study tests FP16 and NF4, not every possible numerical format.",
  "Restricted images cannot be redistributed.",
];

export const FUTURE_SCOPE: readonly string[] = [
  "Additional VLM families",
  "SmolVLM model-size comparisons",
  "Additional quantization formats",
  "Additional image corruption types",
  "Rotation or skew",
  "Occlusion or missing regions",
  "Compression artifacts",
  "Noise",
  "Cross-domain transfer",
  "Additional visual-question-answering datasets",
  "Multiple simultaneous CelebA attributes",
  "Larger test sets",
  "Dedicated cluster execution",
  "More detailed energy and latency measurements",
];

export const LAYPERSON_SUMMARY: readonly string[] = [
  "We are not teaching the AI new information. We are taking one already-trained model and changing how much memory different parts of it use.",
  "We create eight versions of the model. Each version distributes high and low precision differently.",
  "We show every version the same questions under clean, dark, and blurry conditions.",
  "We choose a version using development data while enforcing the same memory limit.",
  "We then test whether a choice made using clean images still works well when images are corrupted.",
  "The final result may show a meaningful difference, a very small difference, no difference, or an inconclusive difference. Every one of those outcomes answers part of the research question.",
];
