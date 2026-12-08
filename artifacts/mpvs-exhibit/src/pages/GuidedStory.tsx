import { useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Aperture,
  Check,
  ChevronRight,
  CircleGauge,
  Eye,
  LockKeyhole,
  MemoryStick,
  MessageSquareText,
  Moon,
  ScanSearch,
} from "lucide-react";
import { CANDIDATES } from "@/data/candidates";
import { CurrentDeepDive } from "@/components/current/CurrentDeepDive";
import { CelebAResults } from "@/components/results/CelebAResults";
import { CELEBA_CAPS } from "@/data/celebaResults";
import FutureLab from "@/pages/FutureLab";

type Condition = "clean" | "dark" | "blur";
type Precision = "FP16" | "NF4";
type ComponentKey = "vision" | "connector" | "language";

const conditions: Array<{ id: Condition; label: string; note: string }> = [
  { id: "clean", label: "Clean", note: "Original image" },
  { id: "dark", label: "Darker", note: "60% brightness" },
  { id: "blur", label: "Blurrier", note: "Softened detail" },
];

const components: Array<{
  id: ComponentKey;
  label: string;
  short: string;
  description: string;
  icon: typeof Eye;
}> = [
  {
    id: "vision",
    label: "Vision encoder",
    short: "Sees the image",
    description:
      "Finds visual patterns and turns the pixels into useful features.",
    icon: Eye,
  },
  {
    id: "connector",
    label: "Connector",
    short: "Translates",
    description:
      "Reformats visual features for the language model. Changing connector precision frequently produced identical or nearly identical results. The connector has only one supported linear layer and a very small share of model weight storage, so this experiment has limited ability to detect a connector-specific effect.",
    icon: ScanSearch,
  },
  {
    id: "language",
    label: "Language model",
    short: "Answers the question",
    description:
      "Combines image information with the prompt and produces Yes or No.",
    icon: MessageSquareText,
  },
];

const candidates = CANDIDATES.map((candidate) => ({
  id: candidate.id,
  choice: {
    vision: candidate.vision.toUpperCase() as Precision,
    connector: candidate.connector.toUpperCase() as Precision,
    language: candidate.language.toUpperCase() as Precision,
  },
  memory: candidate.weightBytes / 1_000_000_000,
}));

function candidateMemory(choice: Record<ComponentKey, Precision>) {
  return candidates.find((candidate) =>
    components.every((item) => candidate.choice[item.id] === choice[item.id]),
  )!.memory;
}

function scrollTo(id: string) {
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function ImageExperiment() {
  const [condition, setCondition] = useState<Condition>("clean");
  const current = conditions.find((item) => item.id === condition)!;
  const filter =
    condition === "dark"
      ? "brightness(.42)"
      : condition === "blur"
        ? "blur(5px)"
        : "none";

  return (
    <div className="sample-card">
      <div className="sample-topline">
        <span>Sample 01</span>
        <span>Synthetic image</span>
      </div>
      <div className="sample-image-wrap">
        <img
          src={`${import.meta.env.BASE_URL}dog-sample.png`}
          alt="A golden-brown dog sitting in a grassy park"
          className="sample-image"
          style={{ filter }}
        />
        <span className="condition-chip">{current.note}</span>
      </div>
      <div className="condition-tabs" aria-label="Image condition">
        {conditions.map((item) => (
          <button
            type="button"
            key={item.id}
            className={condition === item.id ? "active" : ""}
            onClick={() => setCondition(item.id)}
            aria-pressed={condition === item.id}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="answer-row">
        <div>
          <span className="answer-label">Question</span>
          <p>Is there a dog in this image?</p>
        </div>
        <div className="model-answer">
          <span className="answer-label">Model answer</span>
          <p>
            <Check size={16} /> Yes
          </p>
        </div>
      </div>
    </div>
  );
}

function ModelExplainer() {
  const [active, setActive] = useState<ComponentKey>("vision");
  const selected = components.find((item) => item.id === active)!;

  return (
    <div className="model-explainer">
      <div className="pipeline" role="list" aria-label="Model pipeline">
        <div className="pipeline-input">
          <Aperture size={20} /> Image
        </div>
        {components.map((item) => {
          const Icon = item.icon;
          return (
            <div className="pipeline-group" key={item.id}>
              <ChevronRight className="pipeline-arrow" aria-hidden />
              <button
                type="button"
                className={`pipeline-node ${item.id} ${active === item.id ? "active" : ""}`}
                onClick={() => setActive(item.id)}
                aria-pressed={active === item.id}
              >
                <Icon size={20} />
                <span>
                  <strong>{item.label}</strong>
                  <small>{item.short}</small>
                </span>
              </button>
            </div>
          );
        })}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          className={`component-note ${selected.id}`}
          key={selected.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          <span>{selected.label}</span>
          <p>{selected.description}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function PrecisionBuilder() {
  const [choice, setChoice] = useState<Record<ComponentKey, Precision>>({
    vision: "NF4",
    connector: "FP16",
    language: "NF4",
  });
  const [cap, setCap] = useState(CELEBA_CAPS.lower.bytes / 1_000_000_000);
  const memory = candidateMemory(choice);
  const eligibleCount = useMemo(
    () => candidates.filter((item) => item.memory <= cap).length,
    [cap],
  );
  const fits = memory <= cap;
  const capMode = cap < 3 ? "lower" : "higher";
  const winnerId =
    capMode === "lower"
      ? CELEBA_CAPS.lower.cleanWinner
      : CELEBA_CAPS.higher.universalWinner;
  const winnerLabel =
    capMode === "lower" ? "Clean-development winner" : "Universal winner";
  const toggle = (id: ComponentKey) =>
    setChoice((current) => ({
      ...current,
      [id]: current[id] === "FP16" ? "NF4" : "FP16",
    }));

  return (
    <div className="builder-grid">
      <div className="builder-panel">
        <div className="builder-heading">
          <div>
            <p className="eyebrow">Your candidate</p>
            <h3>{components.map((item) => choice[item.id]).join(" · ")}</h3>
          </div>
          <span className={`fit-badge ${fits ? "fits" : "over"}`}>
            {fits ? "Fits cap" : "Over cap"}
          </span>
        </div>
        <div className="precision-rows">
          {components.map((item) => (
            <div className="precision-row" key={item.id}>
              <span>{item.label}</span>
              <button
                type="button"
                className={`precision-toggle ${choice[item.id].toLowerCase()}`}
                onClick={() => toggle(item.id)}
                aria-label={`${item.label}: ${choice[item.id]}. Click to change.`}
              >
                <span className="toggle-knob" />
                <strong>{choice[item.id]}</strong>
              </button>
            </div>
          ))}
        </div>
        <div className="memory-readout">
          <div className="memory-label">
            <span>Approx. stored weights</span>
            <strong>{memory.toFixed(2)} GB</strong>
          </div>
          <div className="memory-track">
            <motion.div
              animate={{ width: `${(memory / 4.493569888) * 100}%` }}
            />
          </div>
          <div className="memory-scale">
            <span>1.56 GB</span>
            <span>4.49 GB</span>
          </div>
        </div>
      </div>
      <div className="cap-panel">
        <div className="cap-number">
          <MemoryStick size={20} />
          <span>
            <strong>{cap.toFixed(2)} GB</strong> memory cap
          </span>
        </div>
        <div
          className="cap-presets"
          role="group"
          aria-label="Measured CelebA memory caps"
        >
          <button
            type="button"
            className={capMode === "lower" ? "active" : ""}
            onClick={() => setCap(CELEBA_CAPS.lower.bytes / 1_000_000_000)}
          >
            Lower · 2.18 GB
          </button>
          <button
            type="button"
            className={capMode === "higher" ? "active" : ""}
            onClick={() => setCap(CELEBA_CAPS.higher.bytes / 1_000_000_000)}
          >
            Higher · 3.90 GB
          </button>
        </div>
        <input
          type="range"
          min="1.56"
          max="4.50"
          step="0.01"
          value={cap}
          onChange={(event) => setCap(Number(event.target.value))}
          aria-label="Memory cap"
        />
        <div className="candidate-summary">
          <strong>{eligibleCount} of 8</strong>
          <span>candidates fit fairly under this cap</span>
        </div>
        <div className="candidate-grid" aria-label="Eight precision candidates">
          {candidates.map((item, index) => (
            <div
              className={`candidate-dot ${item.memory <= cap ? "eligible" : ""} ${item.id === winnerId ? "winner" : ""}`}
              key={item.id}
              title={`${item.memory.toFixed(2)} GB`}
            >
              <span>{index + 1}</span>
              <small>{item.memory.toFixed(2)}</small>
            </div>
          ))}
        </div>
        <div className="measured-winner">
          <span>{winnerLabel}</span>
          <code>{winnerId}</code>
          <p>
            {capMode === "lower"
              ? "This candidate keeps the connector in FP16 while quantizing vision and language."
              : "This candidate preserves the language backbone in FP16 while quantizing vision and connector."}
          </p>
        </div>
        <p className="winner-warning">
          This does not prove that the language backbone must always remain
          FP16. It is the selected configuration for this model, dataset, caps,
          and development sample.
        </p>
      </div>
    </div>
  );
}

function StatusCard({
  kind,
  label,
  title,
  children,
}: {
  kind: string;
  label: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <article className={`status-card ${kind}`}>
      <span className="status-label">{label}</span>
      <h3>{title}</h3>
      <div>{children}</div>
    </article>
  );
}

function ModeSwitch({
  mode,
  onChange,
}: {
  mode: "current" | "future";
  onChange: (mode: "current" | "future") => void;
}) {
  return (
    <div
      className="research-mode-switch"
      role="group"
      aria-label="Research view"
    >
      <button
        type="button"
        className={mode === "current" ? "active" : ""}
        onClick={() => onChange("current")}
      >
        <span>Current Project</span>
        <small>validated scope</small>
      </button>
      <button
        type="button"
        className={mode === "future" ? "active" : ""}
        onClick={() => onChange("future")}
      >
        <span>Future Research Lab</span>
        <small>exploratory concepts</small>
      </button>
    </div>
  );
}

function CurrentProject({
  onMode,
}: {
  onMode: (mode: "current" | "future") => void;
}) {
  const reduceMotion = useReducedMotion();
  const reveal = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-80px" },
        transition: { duration: 0.5 },
      };

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <a
          href="#top"
          className="brand"
          aria-label="Mixed-Precision Visual Shift home"
        >
          <span>Mixed-Precision Visual Shift</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#model">The model</a>
          <a href="#build">Try a mix</a>
          <a href="#evidence">Evidence</a>
        </nav>
        <span className="header-status">
          <i /> Overall project in progress
        </span>
      </header>
      <div className="mode-bar">
        <ModeSwitch mode="current" onChange={onMode} />
      </div>

      <main id="main">
        <section className="hero" id="top">
          <motion.div
            className="hero-copy"
            initial={reduceMotion ? undefined : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="eyebrow">An interactive research story</p>
            <h1>
              When the image changes, does the <em>best</em> small model change
              too?
            </h1>
            <p className="hero-lede">
              How does reducing model memory affect a vision-language model when
              images become darker or blurrier?
            </p>
            <button
              className="primary-button"
              type="button"
              onClick={() => scrollTo("question")}
            >
              Start the experiment
            </button>
          </motion.div>
          <motion.div
            initial={reduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12 }}
          >
            <ImageExperiment />
          </motion.div>
        </section>

        <div className="current-scope-strip" aria-label="Current project scope">
          <span>
            <strong>SmolVLM2-2.2B-Instruct</strong>primary model
          </span>
          <span>
            <strong>3 components</strong>vision · connector · language
          </span>
          <span>
            <strong>8 candidates</strong>FP16 and NF4
          </span>
          <span>
            <strong>2 corruptions</strong>darkness and blur
          </span>
          <span>
            <strong>2 datasets</strong>POPE–COCO and CelebA
          </span>
        </div>

        <section className="question-section" id="question">
          <motion.div className="question-card" {...reveal}>
            <p className="eyebrow">The question</p>
            <blockquote>
              Under the same memory limit, does the best precision mix for a
              clean image remain the best when the image becomes darker or
              blurrier?
            </blockquote>
            <div className="question-foot">
              <span>
                <MemoryStick size={18} /> Same memory budget
              </span>
              <span>
                <Moon size={18} /> Different image quality
              </span>
              <span>
                <CircleGauge size={18} /> Fair comparison
              </span>
            </div>
          </motion.div>
        </section>

        <section className="content-section why-section" id="why">
          <motion.div className="section-heading" {...reveal}>
            <p className="eyebrow">Why this matters</p>
            <h2>Use the same memory more intelligently.</h2>
            <p>
              Vision-language models understand images and text, but their
              weights require substantial memory. Quantization stores supported
              weights with fewer bits—and different components may not react the
              same way.
            </p>
          </motion.div>
          <motion.div className="why-comparison" {...reveal}>
            <article>
              <span>Uniform quantization</span>
              <h3>Reduce precision everywhere.</h3>
              <div className="uniform-blocks">
                <i />
                <i />
                <i />
              </div>
              <p>
                Simple, but it assumes every component benefits equally from
                higher precision.
              </p>
            </article>
            <div className="why-or">versus</div>
            <article>
              <span>Mixed precision</span>
              <h3>Protect selected components.</h3>
              <div className="mixed-blocks">
                <i />
                <i />
                <i />
              </div>
              <p>
                Keep some components at FP16 and compress others to NF4 under
                the same cap.
              </p>
            </article>
          </motion.div>
          <p className="why-question">
            Can the model use the same memory more intelligently?
          </p>
        </section>

        <section className="content-section" id="model">
          <motion.div className="section-heading" {...reveal}>
            <p className="eyebrow">First, meet the model</p>
            <h2>Three parts. One answer.</h2>
            <p>
              A vision-language model passes information through three main
              components. Click each one to see its role.
            </p>
          </motion.div>
          <motion.div {...reveal}>
            <ModelExplainer />
          </motion.div>
          <motion.div className="precision-explainer" {...reveal}>
            <div className="precision-card fp16-card">
              <span className="precision-pill fp16">FP16</span>
              <h3>More detail</h3>
              <p>
                Stores supported weights with higher precision. It is our
                higher-memory reference.
              </p>
              <div className="bit-visual dense">
                {Array.from({ length: 16 }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
            </div>
            <div className="versus">or</div>
            <div className="precision-card nf4-card">
              <span className="precision-pill nf4">NF4</span>
              <h3>Less memory</h3>
              <p>
                Stores supported linear weights in a compact form—roughly
                four-bit values plus extra quantization information.
              </p>
              <div className="bit-visual">
                {Array.from({ length: 4 }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
            </div>
          </motion.div>
          <p className="precision-note">
            Lower precision saves memory, but its effect may depend on{" "}
            <strong>which component</strong> is compressed.
          </p>
        </section>

        <section className="build-section" id="build">
          <motion.div className="section-heading light" {...reveal}>
            <p className="eyebrow">Try the idea</p>
            <h2>Build a precision mix.</h2>
            <p>
              Each component can use FP16 or NF4. That creates 2 × 2 × 2 = 8
              candidates.
            </p>
          </motion.div>
          <motion.div {...reveal}>
            <PrecisionBuilder />
          </motion.div>
        </section>

        <section className="content-section experiment-section">
          <motion.div className="section-heading" {...reveal}>
            <p className="eyebrow">A fair experiment</p>
            <h2>Choose first. Test once.</h2>
            <p>
              Every strategy gets the same memory cap, candidate set, and number
              of development examples.
            </p>
          </motion.div>
          <motion.div className="experiment-flow" {...reveal}>
            {[
              [
                "01",
                "Set the cap",
                "Only candidates below the same memory limit can compete.",
              ],
              [
                "02",
                "Choose on development data",
                "Compare clean-selected, target-selected, and mixed-selected strategies.",
              ],
              [
                "03",
                "Lock the winner",
                "The selected candidate and evaluation rules stop changing.",
              ],
              [
                "04",
                "Open the test vault",
                "Evaluate once on held-out images and compare the final accuracy.",
              ],
            ].map(([number, title, body], index) => (
              <div className="flow-step" key={number}>
                <span>{number}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
                {index < 3 && <ChevronRight aria-hidden />}
              </div>
            ))}
          </motion.div>
          <motion.div className="vault-note" {...reveal}>
            <LockKeyhole size={23} />
            <div>
              <strong>Test data stays locked during selection.</strong>
              <span>
                Seeing it early would make the final comparison less
                trustworthy.
              </span>
            </div>
          </motion.div>
        </section>

        <CelebAResults />

        <CurrentDeepDive />

        <section className="evidence-section" id="evidence">
          <motion.div className="section-heading" {...reveal}>
            <p className="eyebrow">What we know today</p>
            <h2>Evidence, without the blur.</h2>
            <p>
              Measured findings, active work, and illustrative results are kept
              visibly separate.
            </p>
          </motion.div>
          <motion.div className="status-grid" {...reveal}>
            <StatusCard
              kind="measured"
              label="Measured result"
              title="All 8 candidates passed the audit"
            >
              <p>
                Each configuration matched its requested precision allocation,
                produced a valid answer, and had distinct measured storage.
              </p>
              <div className="stat-pair">
                <span>
                  <strong>1.56 GB</strong> smallest
                </span>
                <span>
                  <strong>4.49 GB</strong> largest
                </span>
              </div>
            </StatusCard>
            <StatusCard
              kind="progress"
              label="In progress"
              title="POPE-COCO remains pending"
            >
              <p>
                CelebA inference and M4 analysis are complete. The overall
                project remains in progress until POPE-COCO inference, analysis,
                and combined reporting are complete.
              </p>
              <div className="progress-line">
                <i />
                <span>Overall project in progress</span>
              </div>
            </StatusCard>
          </motion.div>
        </section>

        <section className="closing-section">
          <motion.div {...reveal}>
            <p className="eyebrow">The outcome</p>
            <h2>Clean-image selection transferred well on CelebA.</h2>
            <p>
              Our CelebA results show that target-aware precision selection
              changed the selected low-memory configuration but did not produce
              a clear accuracy advantage. At the higher memory cap, every
              development strategy selected the same configuration. Clean-image
              selection therefore transferred well across the tested CelebA
              darkness and blur conditions.
            </p>
            <p className="closing-specificity">
              This conclusion is specific to CelebA. POPE-COCO remains necessary
              to determine whether the same pattern appears for object-presence
              questions in more complex scenes.
            </p>
            <button
              type="button"
              className="text-button"
              onClick={() => scrollTo("top")}
            >
              Return to the sample
            </button>
          </motion.div>
        </section>
      </main>
      <footer>
        <span>Mixed-Precision Visual Shift</span>
        <span>Interactive research explainer</span>
      </footer>
    </div>
  );
}

function FutureProject({
  onMode,
}: {
  onMode: (mode: "current" | "future") => void;
}) {
  return (
    <div className="site-shell future-shell">
      <a className="skip-link" href="#future-main">
        Skip to content
      </a>
      <header className="site-header future-header">
        <a
          href="#future-top"
          className="brand"
          aria-label="Mixed-Precision Visual Shift home"
        >
          <span>Mixed-Precision Visual Shift</span>
        </a>
        <nav aria-label="Future lab navigation">
          <a href="#scene-lab">Scene lab</a>
          <a href="#corruption-toolbox">Corruptions</a>
          <a href="#next-study">Study builder</a>
        </nav>
        <span className="header-status future">
          <i /> Future concept
        </span>
      </header>
      <div className="mode-bar future">
        <ModeSwitch mode="future" onChange={onMode} />
      </div>
      <main id="future-main">
        <FutureLab />
      </main>
      <footer>
        <span>Mixed-Precision Visual Shift</span>
        <span>Future scope is not implemented or measured</span>
      </footer>
    </div>
  );
}

export default function GuidedStory() {
  const [mode, setMode] = useState<"current" | "future">("current");
  return mode === "current" ? (
    <CurrentProject onMode={setMode} />
  ) : (
    <FutureProject onMode={setMode} />
  );
}
