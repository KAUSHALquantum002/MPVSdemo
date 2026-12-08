import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Check,
  Eye,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { CANDIDATES } from "@/data/candidates";
import { EXPERIMENT_PROGRESS } from "@/data/experimentProgress";
import { PILOT_RESULTS } from "@/data/observedResults";

type Tab = "data" | "corruptions" | "selection" | "evidence" | "interpretation";

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "data", label: "Data integrity" },
  { id: "corruptions", label: "Corruption lab" },
  { id: "selection", label: "Selection & test" },
  { id: "evidence", label: "Measured evidence" },
  { id: "interpretation", label: "Interpretation" },
];

function DataIntegrity() {
  const [safeSplit, setSafeSplit] = useState(false);
  return (
    <div className="deep-panel-grid">
      <div>
        <p className="deep-kicker">Two datasets, one split rule</p>
        <h3>Keep related images together.</h3>
        <div className="dataset-pair">
          <article>
            <strong>POPE–COCO</strong>
            <p>
              Yes/no questions about objects. Every question from one image
              stays in the same split.
            </p>
            <span>“Is there a bicycle?”</span>
          </article>
          <article>
            <strong>CelebA</strong>
            <p>
              Yes/no questions about visible attributes. Every image of one
              identity stays together.
            </p>
            <span>“Is the person wearing eyeglasses?”</span>
          </article>
        </div>
        <div className="split-row">
          <span>
            <b>Pilot</b>Confirm the experiment works
          </span>
          <span>
            <b>Development</b>Choose a candidate
          </span>
          <span>
            <b>Test</b>Evaluate only after selection
          </span>
        </div>
      </div>
      <div className={`leakage-demo ${safeSplit ? "safe" : "unsafe"}`}>
        <div className="leakage-top">
          <span>
            {safeSplit ? <ShieldCheck /> : <AlertTriangle />}
            {safeSplit ? "Correct split" : "Data leakage"}
          </span>
          <button type="button" onClick={() => setSafeSplit((value) => !value)}>
            {safeSplit ? "Show wrong approach" : "Fix the split"}
          </button>
        </div>
        <div className="variant-source">
          <img
            src={`${import.meta.env.BASE_URL}dog-sample.png`}
            alt="Synthetic source dog"
          />
          <strong>One original image</strong>
        </div>
        <div className="variant-branches">
          <span>
            <i className="clean-thumb" />
            Clean<b>Development</b>
          </span>
          <span>
            <i className="dark-thumb" />
            Dark<b>{safeSplit ? "Development" : "Test"}</b>
          </span>
          <span>
            <i className="blur-thumb" />
            Blur<b>{safeSplit ? "Development" : "Test"}</b>
          </span>
        </div>
        <p>
          {safeSplit
            ? "Assign the original first; every question and transformed version follows it."
            : "The same underlying image appears on both sides of the experiment."}
        </p>
      </div>
    </div>
  );
}

function CorruptionLab() {
  const [kind, setKind] = useState<"clean" | "dark" | "blur">("dark");
  const [severity, setSeverity] = useState(45);
  const filter =
    kind === "dark"
      ? `brightness(${1 - severity * 0.008})`
      : kind === "blur"
        ? `blur(${severity * 0.075}px)`
        : "none";
  return (
    <div className="deep-panel-grid corruption-deep">
      <div className="corruption-image-card">
        <img
          src={`${import.meta.env.BASE_URL}dog-sample.png`}
          alt="Synthetic dog sample with selected visual corruption"
          style={{ filter }}
        />
        <div>
          <span>Correct label remains</span>
          <strong>
            <Check size={16} /> Yes, there is a dog.
          </strong>
        </div>
      </div>
      <div>
        <p className="deep-kicker">Same question, changed pixels</p>
        <h3>How much evidence remains visible?</h3>
        <div className="segment-control">
          {(["clean", "dark", "blur"] as const).map((item) => (
            <button
              type="button"
              className={kind === item ? "active" : ""}
              onClick={() => setKind(item)}
              key={item}
            >
              {item === "dark"
                ? "Darkness"
                : item === "blur"
                  ? "Gaussian blur"
                  : "Clean"}
            </button>
          ))}
        </div>
        <label className="severity-control">
          <span>
            Severity <strong>{severity}%</strong>
          </span>
          <input
            type="range"
            min="0"
            max="80"
            value={severity}
            disabled={kind === "clean"}
            onChange={(event) => setSeverity(Number(event.target.value))}
          />
        </label>
        <p className="explain-copy">
          {kind === "dark"
            ? "Darkness reduces image brightness and hides low-contrast detail."
            : kind === "blur"
              ? "Gaussian blur removes fine visual detail and softens edges."
              : "The unmodified reference condition."}
        </p>
        <div className="human-review">
          <Eye size={20} />
          <p>
            <strong>Human answerability check</strong>Before the main
            experiment, pilot images were manually reviewed to make sure
            questions remained reasonably answerable.
          </p>
        </div>
      </div>
    </div>
  );
}

function SelectionAndTest() {
  const [vaultTried, setVaultTried] = useState(false);
  const [clean, setClean] = useState(84);
  const [target, setTarget] = useState(86);
  const difference = target - clean;
  return (
    <div>
      <div className="strategy-row">
        <article>
          <span>Clean-selected</span>
          <p>
            Choose the candidate that performs best on clean development images.
          </p>
        </article>
        <article>
          <span>Target-selected</span>
          <p>Choose on development images with the target corruption.</p>
        </article>
        <article>
          <span>Mixed-selected</span>
          <p>
            Choose using a fixed mix of clean and corrupted development images.
          </p>
        </article>
      </div>
      <p className="fairness-line">
        <ShieldCheck size={18} />
        All strategies use the same memory cap, candidate set, and number of
        development examples.
      </p>
      <div className="test-calc-grid">
        <button
          type="button"
          className={`test-vault ${vaultTried ? "tried" : ""}`}
          onClick={() => setVaultTried(true)}
        >
          <LockKeyhole />
          <strong>Held-out test vault</strong>
          <span>
            {vaultTried
              ? "Test data cannot be used to choose the candidate."
              : "Try to open during selection"}
          </span>
        </button>
        <div className="difference-calculator">
          <span className="hypo-small">
            Possible POPE outcome — hypothetical
          </span>
          <label>
            Clean-selected test accuracy{" "}
            <input
              type="number"
              min="0"
              max="100"
              value={clean}
              onChange={(event) => setClean(Number(event.target.value))}
            />
            %
          </label>
          <label>
            Target-selected test accuracy{" "}
            <input
              type="number"
              min="0"
              max="100"
              value={target}
              onChange={(event) => setTarget(Number(event.target.value))}
            />
            %
          </label>
          <div>
            <strong>
              {difference > 0 ? "+" : ""}
              {difference.toFixed(1)} pp
            </strong>
            <span>
              {difference > 0
                ? "Target-aware selection performed better."
                : difference < 0
                  ? "Clean selection performed better."
                  : "Both methods performed equally."}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Evidence() {
  const total = CANDIDATES.length * EXPERIMENT_PROGRESS.totalPerCandidate;
  const completed = Object.values(EXPERIMENT_PROGRESS.candidates).reduce(
    (sum, value) => sum + value,
    0,
  );
  const remaining = total - completed;
  return (
    <div>
      <div className="audit-strip">
        <span className="measured-pill">Measured result</span>
        <strong>8 of 8 candidates passed</strong>
        <p>
          Constructed successfully · matched requested precision · valid test
          answer · distinct measured configuration
        </p>
        <b>1.56–4.49 GB</b>
      </div>
      <div className="audit-flow" aria-label="Configuration verification flow">
        {[
          "Requested configuration",
          "Fresh original model",
          "Apply precision choices",
          "Inspect actual modules",
          "Measure stored memory",
          "Run test question",
          "Accept or reject",
        ].map((step) => (
          <span key={step}>{step}</span>
        ))}
      </div>
      <div className="pilot-context">
        <strong>Pilot evidence</strong>
        <p>
          The pilot validated feasibility, memory, parser behavior, and
          throughput. The completed 44,080-prediction sweep above now provides
          the primary CelebA evidence.
        </p>
      </div>
      <div className="pilot-grid">
        <div className="pilot-chart">
          <ResponsiveContainer width="100%" height={285}>
            <BarChart
              data={[...PILOT_RESULTS]}
              margin={{ top: 10, right: 8, left: -12, bottom: 44 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="condition"
                angle={-18}
                textAnchor="end"
                interval={0}
                tick={{ fontSize: 11 }}
              />
              <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
              <Tooltip formatter={(value) => [`${value}%`, "Accuracy"]} />
              <Bar
                dataKey="accuracyPercent"
                fill="#2f8f68"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
          <p>
            These are pilot measurements from one FP16 candidate, not final
            comparative results.
          </p>
        </div>
        <div className="pilot-metrics">
          <span>
            <strong>490</strong>generated answers
          </span>
          <span>
            <strong>0</strong>infrastructure failures
          </span>
          <span>
            <strong>0</strong>invalid answers
          </span>
          <span>
            <strong>1.65 s</strong>per answer
          </span>
          <span>
            <strong>2,178</strong>answers per hour
          </span>
          <span>
            <strong>4.94 GiB</strong>peak reserved GPU memory
          </span>
        </div>
      </div>
      <div className="progress-board complete">
        <div className="progress-summary">
          <span className="progress-pill complete">CelebA complete</span>
          <strong>
            {completed.toLocaleString()} / {total.toLocaleString()} predictions
          </strong>
          <p>
            100% complete · {remaining.toLocaleString()} missing variants · 0
            invalid answers
          </p>
        </div>
        <div className="candidate-progress">
          {CANDIDATES.map((candidate, index) => {
            const value = EXPERIMENT_PROGRESS.candidates[candidate.id] ?? 0;
            return (
              <div key={candidate.id}>
                <span>Candidate {index + 1}</span>
                <i>
                  <b
                    style={{
                      width: `${(value / EXPERIMENT_PROGRESS.totalPerCandidate) * 100}%`,
                    }}
                  />
                </i>
                <small>
                  {value.toLocaleString()} /{" "}
                  {EXPERIMENT_PROGRESS.totalPerCandidate.toLocaleString()}
                </small>
              </div>
            );
          })}
        </div>
        <p className="resume-note">
          <Check size={16} /> Identical variant coverage across all eight
          candidates. CelebA inference and M4 analysis are complete.
        </p>
      </div>
    </div>
  );
}

function Interpretation() {
  const limitations = [
    "One primary vision-language model",
    "Only FP16 and NF4",
    "Darkness and Gaussian blur only",
    "Two datasets with different questions",
    "Human review involves judgment",
    "Small differences may be uncertain",
    "Weight storage differs from total GPU memory",
    "Colab timeouts affect logistics",
    "Null and negative results remain valid",
  ];
  return (
    <div>
      <div className="uncertainty-demo">
        <div>
          <span>Grouped resampling</span>
          <strong>Image / identity groups stay together</strong>
          <p>
            POPE questions are grouped by image. CelebA images are grouped by
            identity. Repeatedly resampling these groups estimates how stable
            the accuracy difference is.
          </p>
        </div>
        <div className="interval-visual">
          <span>−4</span>
          <i>
            <b style={{ left: "28%", width: "49%" }} />
            <em style={{ left: "58%" }} />
            <u style={{ left: "50%" }} />
          </i>
          <span>+4 pp</span>
          <small>Example interval crosses zero → inconclusive</small>
        </div>
      </div>
      <div className="question-cards">
        {[
          "Does the best clean-image configuration remain best after corruption?",
          "Does target-aware development selection improve corrupted test performance?",
          "Can mixed development data provide a useful compromise?",
          "Which components appear most sensitive to reduced precision?",
        ].map((item) => (
          <article key={item}>{item}</article>
        ))}
      </div>
      <div className="limitations-box">
        <div>
          <p className="deep-kicker">Honest boundaries</p>
          <h3>What this study cannot establish alone</h3>
          <p>
            The connector is especially small, so a weak connector effect may
            mean its precision is unimportant—or simply that it is too small to
            produce a measurable difference.
          </p>
        </div>
        <ul>
          {limitations.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="plain-summary">
        <h3>The whole experiment, simply</h3>
        <ol>
          <li>Start with one pretrained VLM.</li>
          <li>Divide it into vision, connector, and language components.</li>
          <li>
            Create eight FP16/NF4 candidates and measure their real memory.
          </li>
          <li>Show every candidate the same clean, dark, and blurry images.</li>
          <li>Select under a fixed memory cap using development data.</li>
          <li>
            Test whether clean-image selection still works after corruption.
          </li>
        </ol>
        <p>
          The goal is not merely to find the most accurate model. It is to learn
          whether limited memory should be allocated differently when visual
          conditions change.
        </p>
      </div>
    </div>
  );
}

export function CurrentDeepDive() {
  const [tab, setTab] = useState<Tab>("data");
  const panel = useMemo(
    () =>
      ({
        data: <DataIntegrity />,
        corruptions: <CorruptionLab />,
        selection: <SelectionAndTest />,
        evidence: <Evidence />,
        interpretation: <Interpretation />,
      })[tab],
    [tab],
  );
  function go(next: Tab | "top" | "build") {
    if (next === "top" || next === "build") {
      document.getElementById(next)?.scrollIntoView({ behavior: "smooth" });
    } else {
      setTab(next);
      document
        .getElementById("deep-dive")
        ?.scrollIntoView({ behavior: "smooth" });
    }
  }
  return (
    <section className="deep-dive" id="deep-dive">
      <div className="deep-dive-heading">
        <p className="eyebrow">Explore the protocol</p>
        <h2>Go deeper without losing the thread.</h2>
        <p>
          Each panel answers one part of the experiment. The evidence labels
          remain visible throughout.
        </p>
      </div>
      <div className="deep-tabs" role="tablist" aria-label="Experiment details">
        {tabs.map((item) => (
          <button
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? "active" : ""}
            onClick={() => setTab(item.id)}
            key={item.id}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="deep-panel" role="tabpanel">
        {panel}
      </div>
      <div className="summary-actions" aria-label="Story shortcuts">
        <button type="button" onClick={() => go("top")}>
          Restart the story
        </button>
        <button type="button" onClick={() => go("build")}>
          Explore precision candidates
        </button>
        <button type="button" onClick={() => go("corruptions")}>
          Try image corruption
        </button>
        <button type="button" onClick={() => go("selection")}>
          Simulate model selection
        </button>
        <button type="button" onClick={() => go("evidence")}>
          View experiment progress
        </button>
      </div>
    </section>
  );
}
