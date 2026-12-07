import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Beaker,
  Boxes,
  BrainCircuit,
  ChevronRight,
  CircleAlert,
  Clock3,
  Cpu,
  Gauge,
  Image,
  Layers3,
  Network,
  ScanSearch,
  Sparkles,
  Zap,
} from "lucide-react";
import { UrbanScene, type SceneEvidence } from "@/components/future/UrbanScene";

const futureBadge = (
  <span className="future-scope-badge">
    Future scope — not implemented or measured
  </span>
);

const questions: Array<{
  label: string;
  level: string;
  evidence: SceneEvidence;
}> = [
  {
    label: "Is there a bus in the image?",
    level: "Easy · large object",
    evidence: "bus",
  },
  {
    label: "Is the umbrella blue?",
    level: "Medium · color",
    evidence: "umbrella",
  },
  {
    label: "How many parked cars are visible?",
    level: "Medium · count",
    evidence: "cars",
  },
  {
    label: "What word is written on the storefront?",
    level: "Hard · text",
    evidence: "market",
  },
  {
    label: "What time does the clock show?",
    level: "Hard · fine detail",
    evidence: "clock",
  },
  {
    label: "Is the pedestrian in front of the bus?",
    level: "Hard · spatial",
    evidence: "spatial",
  },
];

const corruptionDetails = [
  [
    "Darkness",
    "Reduces luminance and hides shadow detail.",
    "Does low light mostly stress visual feature extraction?",
    "current",
  ],
  [
    "Gaussian blur",
    "Removes fine edges and texture.",
    "Does blur mainly stress the vision encoder?",
    "current",
  ],
  [
    "Brightness increase",
    "Clips bright regions and washes out contrast.",
    "Which component compensates for lost contrast?",
    "future",
  ],
  [
    "Contrast reduction",
    "Compresses differences between light and dark.",
    "Do subtle attributes disappear first?",
    "future",
  ],
  [
    "Motion blur",
    "Smears detail along a direction of movement.",
    "Does directional blur change spatial reasoning?",
    "future",
  ],
  [
    "Defocus blur",
    "Softens edges without a motion direction.",
    "Does it differ from Gaussian blur at equal severity?",
    "future",
  ],
  [
    "Gaussian noise",
    "Adds random grain across the image.",
    "Do small objects become unreliable before large ones?",
    "future",
  ],
  [
    "Salt-and-pepper noise",
    "Replaces scattered pixels with extremes.",
    "Does sparse damage expose different weaknesses?",
    "future",
  ],
  [
    "JPEG compression",
    "Adds block and ringing artifacts near edges.",
    "Does text reading degrade faster than object presence?",
    "future",
  ],
  [
    "Pixelation",
    "Reduces spatial resolution into coarse blocks.",
    "How much resolution does each task need?",
    "future",
  ],
  [
    "Partial occlusion",
    "Hides a selected evidence region.",
    "Does the language model rely more on prior knowledge?",
    "future",
  ],
  [
    "Missing image regions",
    "Removes contiguous parts of the input.",
    "Can context compensate for missing evidence?",
    "future",
  ],
  [
    "Rotation",
    "Changes alignment and orientation.",
    "Are spatial questions more sensitive than object questions?",
    "future",
  ],
  [
    "Perspective skew",
    "Warps geometry and text baselines.",
    "Does geometric distortion stress connector alignment?",
    "future",
  ],
  [
    "Cropping",
    "Removes content near the image edges.",
    "Which questions fail when their evidence leaves the frame?",
    "future",
  ],
  [
    "Color shift",
    "Changes hue relationships and color cues.",
    "Does color shift matter more for attribute questions?",
    "future",
  ],
  [
    "Grayscale",
    "Removes color while preserving luminance.",
    "Which tasks truly require chromatic information?",
    "future",
  ],
  [
    "Fog or haze",
    "Reduces long-range contrast and clarity.",
    "Do distant objects fail before central ones?",
    "future",
  ],
  [
    "Rain or snow",
    "Adds structured weather interference.",
    "Do repeated streaks behave like noise or occlusion?",
    "future",
  ],
  [
    "Lens distortion",
    "Bends straight lines toward image edges.",
    "Does distortion hurt spatial alignment?",
    "future",
  ],
] as const;

const modelProfiles = {
  "Small VLM": [32, 12, 56],
  "Medium VLM": [38, 16, 46],
  "Large VLM": [26, 10, 64],
  "Vision-heavy architecture": [58, 12, 30],
  "Language-heavy architecture": [24, 9, 67],
  "Model with a larger connector": [30, 34, 36],
  "Different vision encoder": [48, 10, 42],
} as const;

const futureFormats = [
  "FP32",
  "BF16",
  "FP16",
  "INT8",
  "NF4",
  "INT4",
  "Other quantizer",
];
const tasks = [
  "Object existence",
  "Facial attributes",
  "Text reading",
  "Counting",
  "Spatial reasoning",
  "Species recognition",
  "Scene understanding",
  "Chart or document understanding",
  "General visual QA",
];
const realWorld = [
  "Low-light phone photos",
  "Moving-camera blur",
  "Poor internet compression",
  "Partially transmitted images",
  "Security-camera footage",
  "Weather interference",
  "Scanned documents",
  "Small or distant objects",
];
const measurements = [
  "End-to-end latency",
  "Energy consumption",
  "GPU memory",
  "CPU memory",
  "Weight storage",
  "Throughput",
  "Invalid-answer rate",
  "Calibration",
  "Accuracy by question type",
  "Demographic fairness",
  "Hardware robustness",
  "Cost per thousand answers",
];

function FutureHeading({
  kicker,
  title,
  body,
}: {
  kicker: string;
  title: string;
  body: string;
}) {
  return (
    <div className="future-heading">
      {futureBadge}
      <p>{kicker}</p>
      <h2>{title}</h2>
      <div>{body}</div>
    </div>
  );
}

function SceneLab() {
  const [question, setQuestion] = useState(questions[1]);
  const [corruption, setCorruption] = useState("Gaussian blur");
  const [severity, setSeverity] = useState(42);
  const [reveal, setReveal] = useState(55);
  const filter =
    corruption === "Darkness"
      ? `brightness(${1 - severity * 0.008})`
      : corruption === "Gaussian blur"
        ? `blur(${severity * 0.08}px)`
        : corruption === "Brightness increase"
          ? `brightness(${1 + severity * 0.012})`
          : corruption === "Color shift"
            ? `hue-rotate(${severity * 2.2}deg)`
            : corruption === "Grayscale"
              ? `grayscale(${severity}%)`
              : corruption === "Contrast reduction"
                ? `contrast(${1 - severity * 0.007})`
                : corruption.includes("blur")
                  ? `blur(${severity * 0.06}px)`
                  : corruption === "Fog or haze"
                    ? `contrast(${1 - severity * 0.006}) brightness(${1 + severity * 0.004})`
                    : `saturate(${1 - severity * 0.005}) contrast(${1 - severity * 0.002})`;
  const transform =
    corruption === "Cropping"
      ? `scale(${1 + severity * 0.004})`
      : corruption === "Rotation"
        ? `rotate(${(severity - 50) * 0.18}deg) scale(1.08)`
        : corruption === "Perspective skew"
          ? `skewX(${(severity - 50) * 0.12}deg) scale(1.06)`
          : undefined;

  return (
    <div className="future-scene-grid">
      <div className="scene-compare-card">
        <div className="scene-toolbar">
          <span>Before</span>
          <strong>
            {corruption} · {severity}%
          </strong>
          <span>After</span>
        </div>
        <div className="scene-compare">
          <UrbanScene highlight={question.evidence} />
          <div
            className="scene-after"
            data-corruption={corruption}
            style={{ clipPath: `inset(0 0 0 ${reveal}%)`, filter, transform }}
          >
            <UrbanScene highlight={question.evidence} />
          </div>
          <i style={{ left: `${reveal}%` }}>
            <span />
          </i>
        </div>
        <label className="future-range">
          <span>Move the before / after boundary</span>
          <input
            type="range"
            min="5"
            max="95"
            value={reveal}
            onChange={(event) => setReveal(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="question-panel">
        <p className="future-mini-label">Question sensitivity</p>
        <h3>{question.label}</h3>
        <span>{question.level}</span>
        <div className="question-list">
          {questions.map((item) => (
            <button
              type="button"
              className={item.label === question.label ? "active" : ""}
              onClick={() => setQuestion(item)}
              key={item.label}
            >
              {item.label}
            </button>
          ))}
        </div>
        <label>
          <span>Corruption</span>
          <select
            value={corruption}
            onChange={(event) => setCorruption(event.target.value)}
          >
            {corruptionDetails.map(([name]) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="future-range">
          <span>
            Severity <strong>{severity}%</strong>
          </span>
          <input
            type="range"
            min="0"
            max="100"
            value={severity}
            onChange={(event) => setSeverity(Number(event.target.value))}
          />
        </label>
        <p className="question-note">
          The highlighted region contains the evidence needed to answer. A
          single corruption can affect easy, medium, and hard questions very
          differently.
        </p>
      </div>
    </div>
  );
}

function ModelAndPrecisionLab() {
  const [model, setModel] = useState<keyof typeof modelProfiles>("Small VLM");
  const [format, setFormat] = useState("FP16");
  const sizes = modelProfiles[model];
  return (
    <div className="future-two-col">
      <article className="future-card architecture-card">
        <div className="future-card-top">
          <Network size={21} />
          <span>Architecture explorer</span>
        </div>
        <label>
          <span>Conceptual model</span>
          <select
            value={model}
            onChange={(event) =>
              setModel(event.target.value as keyof typeof modelProfiles)
            }
          >
            {Object.keys(modelProfiles).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <div className="architecture-bars">
          {["Vision encoder", "Connector", "Language model"].map(
            (name, index) => (
              <div key={name}>
                <span>{name}</span>
                <motion.i animate={{ width: `${sizes[index]}%` }} />
                <small>{sizes[index]} relative units</small>
              </div>
            ),
          )}
        </div>
        <p>
          Different architectures may respond differently. A sensitive component
          in one VLM may be less sensitive in another.
        </p>
        <p className="model-family-note">
          Possible future families: SmolVLM, LLaVA, Qwen-VL, PaliGemma, and
          other open vision-language models. None are claimed as tested here.
        </p>
        <blockquote>
          Does the best precision allocation transfer across model
          architectures?
        </blockquote>
      </article>
      <article className="future-card format-card">
        <div className="future-card-top">
          <Cpu size={21} />
          <span>Precision formats</span>
        </div>
        <div className="format-grid">
          {futureFormats.map((item) => (
            <button
              type="button"
              onClick={() => setFormat(item)}
              className={`${format === item ? "active" : ""} ${item === "FP16" || item === "NF4" ? "current" : "future"}`}
              key={item}
            >
              {item}
              <small>
                {item === "FP16" || item === "NF4" ? "current study" : "future"}
              </small>
            </button>
          ))}
        </div>
        <div className="format-warning">
          <CircleAlert size={19} />
          <p>
            <strong>A requested bit width is not enough.</strong> Every future
            quantizer needs an implementation audit, memory measurement, and
            compatibility validation. Four-bit methods are not interchangeable.
          </p>
        </div>
      </article>
    </div>
  );
}

function CorruptionToolbox() {
  const [selected, setSelected] = useState(2);
  const [stack, setStack] = useState<string[]>(["Darkness", "Gaussian blur"]);
  const active = corruptionDetails[selected];
  function toggle(name: string) {
    setStack((items) =>
      items.includes(name)
        ? items.filter((item) => item !== name)
        : [...items, name].slice(-4),
    );
  }
  return (
    <div className="toolbox-grid">
      <div className="corruption-list">
        {corruptionDetails.map(([name, , , scope], index) => (
          <button
            type="button"
            onClick={() => setSelected(index)}
            className={index === selected ? "active" : ""}
            key={name}
          >
            <span>{name}</span>
            <small>
              {scope === "current" ? "current study" : "future scope"}
            </small>
          </button>
        ))}
      </div>
      <div className="corruption-detail">
        {futureBadge}
        <p className="future-mini-label">Selected corruption</p>
        <h3>{active[0]}</h3>
        <p>{active[1]}</p>
        <blockquote>{active[2]}</blockquote>
        <button
          type="button"
          className="future-action"
          onClick={() => toggle(active[0])}
        >
          {stack.includes(active[0])
            ? "Remove from compound test"
            : "Add to compound test"}
        </button>
        <div className="transform-order">
          <span>Transformation order</span>
          <div>
            <b>Original</b>
            {stack.map((item) => (
              <span key={item}>
                <ChevronRight size={15} />
                <b>{item}</b>
              </span>
            ))}
            <ChevronRight size={15} />
            <b>Final input</b>
          </div>
        </div>
        <p className="complexity-note">
          <CircleAlert size={17} /> Order changes the resulting image. A future
          protocol must freeze both values and order—and combinations grow very
          quickly.
        </p>
      </div>
    </div>
  );
}

function ExperimentBuilder() {
  const [family, setFamily] = useState("SmolVLM family");
  const [size, setSize] = useState("Small");
  const [models, setModels] = useState(2);
  const [formats, setFormats] = useState(3);
  const [components, setComponents] = useState(3);
  const [severityLevels, setSeverityLevels] = useState(2);
  const [memoryCaps, setMemoryCaps] = useState(2);
  const [dev, setDev] = useState(600);
  const [test, setTest] = useState(500);
  const [seeds, setSeeds] = useState(1);
  const [selectedDatasets, setSelectedDatasets] = useState([
    "POPE–COCO",
    "CelebA",
  ]);
  const [selectedTasks, setSelectedTasks] = useState(["Object existence"]);
  const [selectedCorruptions, setSelectedCorruptions] = useState([
    "Darkness",
    "Gaussian blur",
  ]);
  const datasetChoices = [
    "POPE–COCO",
    "CelebA",
    "TextVQA",
    "GQA",
    "iNaturalist",
  ];
  const taskChoices = [
    "Object existence",
    "Text reading",
    "Counting",
    "Spatial reasoning",
  ];
  const corruptionChoices = [
    "Darkness",
    "Gaussian blur",
    "JPEG compression",
    "Noise",
    "Occlusion",
  ];
  function toggle(
    value: string,
    current: string[],
    setter: (values: string[]) => void,
  ) {
    if (current.includes(value)) {
      if (current.length > 1) setter(current.filter((item) => item !== value));
    } else setter([...current, value]);
  }
  const stats = useMemo(() => {
    const configurations = Math.pow(formats, components);
    const conditions = 1 + selectedCorruptions.length * severityLevels;
    const answers =
      models *
      configurations *
      selectedDatasets.length *
      selectedTasks.length *
      conditions *
      memoryCaps *
      (dev + test) *
      seeds;
    const gpuHours = (answers * 1.65) / 3600;
    const storage = answers * 0.0012;
    const level =
      answers < 100000
        ? "Small extension"
        : answers < 1000000
          ? "Moderate extension"
          : answers < 10000000
            ? "Large experiment"
            : answers < 50000000
              ? "Computationally expensive"
              : "Likely impractical without a cluster";
    return { configurations, answers, gpuHours, storage, level };
  }, [
    models,
    formats,
    components,
    selectedDatasets.length,
    selectedTasks.length,
    selectedCorruptions.length,
    severityLevels,
    memoryCaps,
    dev,
    test,
    seeds,
  ]);
  const inputs = [
    ["Models", models, setModels, 1, 8],
    ["Precision formats", formats, setFormats, 2, 7],
    ["Components", components, setComponents, 2, 5],
    ["Severity levels", severityLevels, setSeverityLevels, 1, 6],
    ["Memory caps", memoryCaps, setMemoryCaps, 1, 5],
    ["Development questions", dev, setDev, 100, 3000],
    ["Test questions", test, setTest, 100, 3000],
    ["Random seeds", seeds, setSeeds, 1, 5],
  ] as const;
  return (
    <div className="study-builder">
      <div className="builder-inputs">
        <div className="builder-selects">
          <label>
            <span>Model family</span>
            <select
              value={family}
              onChange={(event) => setFamily(event.target.value)}
            >
              {[
                "SmolVLM family",
                "LLaVA family",
                "Qwen-VL family",
                "PaliGemma family",
                "Other open VLM",
              ].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Model size</span>
            <select
              value={size}
              onChange={(event) => setSize(event.target.value)}
            >
              {["Small", "Medium", "Large"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="builder-choice-group">
          <span>Datasets</span>
          <div>
            {datasetChoices.map((item) => (
              <button
                type="button"
                className={selectedDatasets.includes(item) ? "active" : ""}
                onClick={() =>
                  toggle(item, selectedDatasets, setSelectedDatasets)
                }
                key={item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="builder-choice-group">
          <span>Task types</span>
          <div>
            {taskChoices.map((item) => (
              <button
                type="button"
                className={selectedTasks.includes(item) ? "active" : ""}
                onClick={() => toggle(item, selectedTasks, setSelectedTasks)}
                key={item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="builder-choice-group">
          <span>Corruptions</span>
          <div>
            {corruptionChoices.map((item) => (
              <button
                type="button"
                className={selectedCorruptions.includes(item) ? "active" : ""}
                onClick={() =>
                  toggle(item, selectedCorruptions, setSelectedCorruptions)
                }
                key={item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        {inputs.map(([label, value, setter, min, max]) => (
          <label key={label}>
            <span>
              {label}
              <strong>{value.toLocaleString()}</strong>
            </span>
            <input
              type="range"
              min={min}
              max={max}
              step={label.includes("questions") ? 100 : 1}
              value={value}
              onChange={(event) => setter(Number(event.target.value))}
            />
          </label>
        ))}
      </div>
      <div className="builder-output">
        <span className="hypothetical-estimate">
          Hypothetical planning estimate
        </span>
        <p>Experimental complexity</p>
        <h3>{stats.level}</h3>
        <div className="builder-math">
          <span>
            {models} {size.toLowerCase()} {family}
          </span>
          <b>×</b>
          <span>{stats.configurations.toLocaleString()} configurations</span>
          <b>×</b>
          <span>{selectedDatasets.length} datasets</span>
          <b>×</b>
          <span>
            {1 + selectedCorruptions.length * severityLevels} conditions
          </span>
          <b>×</b>
          <span>{(dev + test).toLocaleString()} questions</span>
        </div>
        <strong className="answer-total">
          {stats.answers.toLocaleString()}
          <small>generated answers</small>
        </strong>
        <div className="estimate-grid">
          <span>
            <Clock3 size={17} />
            <strong>{Math.round(stats.gpuHours).toLocaleString()} h</strong>
            approx. GPU time
          </span>
          <span>
            <Boxes size={17} />
            <strong>{Math.round(stats.storage).toLocaleString()} MB</strong>
            approx. output storage
          </span>
        </div>
        {stats.answers >= 1000000 && (
          <div className="builder-warning">
            <CircleAlert size={18} />
            This experiment has grown substantially. Consider testing one
            additional model or corruption first.
          </div>
        )}
      </div>
    </div>
  );
}

export default function FutureLab() {
  const reduce = useReducedMotion();
  const reveal = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-60px" },
        transition: { duration: 0.45 },
      };
  return (
    <div className="future-lab">
      <section className="future-hero" id="future-top">
        <motion.div {...reveal}>
          <span className="future-concept-label">
            Future research concept — not part of the current results
          </span>
          <p className="eyebrow">Future Research Lab</p>
          <h1>What happens when the experiment grows?</h1>
          <p>
            The current project validates a controlled foundation using one
            model, two precision formats, two datasets, and two corruption
            families. This lab explores how the same method could scale—without
            presenting any of it as measured.
          </p>
          <div className="future-hero-facts">
            <span>
              <BrainCircuit />
              More architectures
            </span>
            <span>
              <Layers3 />
              Compound corruptions
            </span>
            <span>
              <Gauge />
              Operational measurements
            </span>
          </div>
        </motion.div>
      </section>

      <section className="future-section" id="scene-lab">
        <motion.div {...reveal}>
          <FutureHeading
            kicker="A shared visual testbed"
            title="One scene. Many ways to lose evidence."
            body="Select a question, locate its evidence, then apply a conceptual corruption. The same visual change can affect each question differently."
          />
          <SceneLab />
        </motion.div>
      </section>

      <section className="future-section alt" id="architecture-lab">
        <motion.div {...reveal}>
          <FutureHeading
            kicker="Dimensions 1 & 2"
            title="Architectures and formats"
            body="Future studies could compare component proportions and more storage formats, with a fresh audit for every implementation."
          />
          <ModelAndPrecisionLab />
        </motion.div>
      </section>

      <section className="future-section" id="corruption-toolbox">
        <motion.div {...reveal}>
          <FutureHeading
            kicker="Dimensions 3 & 4"
            title="A larger corruption toolbox"
            body="Explore individual transformations, then assemble a compound sequence. Component effects remain research questions until measured."
          />
          <CorruptionToolbox />
        </motion.div>
      </section>

      <section className="future-section alt" id="future-tasks">
        <motion.div {...reveal}>
          <FutureHeading
            kicker="Dimensions 5–9"
            title="Transfer beyond one task"
            body="Different datasets, architectures, and real-world conditions ask whether a precision rule generalizes—or must be rediscovered each time."
          />
          <div className="future-topic-grid">
            <article className="future-topic">
              <ScanSearch />
              <h3>Tasks and datasets</h3>
              <p>
                TextVQA, GQA, iNaturalist, additional COCO-based tasks, and
                other properly licensed datasets could test abilities beyond
                object presence.
              </p>
              <div className="tag-cloud">
                {tasks.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </article>
            <article className="future-topic">
              <Network />
              <h3>Cross-model transfer</h3>
              <ol>
                <li>Select a precision pattern for Model A.</li>
                <li>Apply its pattern to Model B.</li>
                <li>Compare with a Model B-specific choice.</li>
              </ol>
              <blockquote>Do general allocation rules exist?</blockquote>
            </article>
            <article className="future-topic">
              <Layers3 />
              <h3>Cross-corruption transfer</h3>
              <ol>
                <li>Select using darkness.</li>
                <li>Test on blur.</li>
                <li>Reverse the direction.</li>
                <li>Compare with clean selection.</li>
              </ol>
              <blockquote>
                Does robustness transfer between degradations?
              </blockquote>
            </article>
            <article className="future-topic">
              <Image />
              <h3>Real-world conditions</h3>
              <p>
                Synthetic corruption provides control. Real data tests whether
                findings survive outside controlled transformations.
              </p>
              <div className="tag-cloud">
                {realWorld.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </article>
            <article className="future-topic measurements-topic">
              <Zap />
              <h3>Additional measurements</h3>
              <p>
                Smaller weight storage does not automatically mean faster or
                more efficient. Each operational property must be measured
                separately.
              </p>
              <div className="tag-cloud">
                {measurements.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </article>
          </div>
        </motion.div>
      </section>

      <section className="future-section builder-section" id="next-study">
        <motion.div {...reveal}>
          <FutureHeading
            kicker="Future experiment builder"
            title="Design the Next Study"
            body="Adjust the dimensions to see how quickly a controlled extension becomes a major compute project. Every value below is hypothetical."
          />
          <ExperimentBuilder />
        </motion.div>
      </section>

      <section className="future-section" id="scaling">
        <motion.div {...reveal}>
          <FutureHeading
            kicker="Dimension 10"
            title="Scale one question at a time"
            body="Adding everything at once makes it difficult to understand why a result occurred. A staged path preserves interpretability."
          />
          <div className="phase-path">
            {[
              [
                "Complete the core study",
                "Finish the current single-model experiment.",
              ],
              ["Reproduce", "Repeat on a second VLM."],
              ["Expand corruptions", "Add one new family at a time."],
              ["Expand tasks", "Stress different visual abilities."],
              ["Study transfer", "Test across models and corruptions."],
              [
                "Go operational",
                "Evaluate real-world images, energy, latency, and cost.",
              ],
            ].map(([title, body], index) => (
              <div key={title}>
                <span>Phase {index + 1}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
          <div className="current-future-compare">
            <div>
              <span>Current project</span>
              <ul>
                <li>One primary VLM</li>
                <li>FP16 and NF4</li>
                <li>Eight candidates</li>
                <li>Two corruption families</li>
                <li>Two datasets</li>
                <li>Controlled core question</li>
              </ul>
            </div>
            <div>
              <span>Future version</span>
              <ul>
                <li>Multiple architectures</li>
                <li>More precision formats</li>
                <li>Compound corruptions</li>
                <li>More tasks and datasets</li>
                <li>Transfer experiments</li>
                <li>Real-world and operational measures</li>
              </ul>
            </div>
          </div>
          <p className="future-conclusion">
            The current project provides the controlled foundation. The future
            version asks whether the findings generalize across models, tasks,
            corruptions, and real-world conditions.
          </p>
        </motion.div>
      </section>
    </div>
  );
}
