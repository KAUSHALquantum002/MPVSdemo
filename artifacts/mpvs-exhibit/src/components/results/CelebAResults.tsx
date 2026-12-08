import { Check, CircleAlert, Info, ShieldCheck } from "lucide-react";
import {
  CELEBA_CAPS,
  CELEBA_MIXED_RESULTS,
  CELEBA_PRIMARY_RESULTS,
  CELEBA_SELECTION_STABILITY,
  CELEBA_STATUS,
  PROJECT_MILESTONES,
  REMAINING_WORK,
} from "@/data/celebaResults";

function signed(value: number) {
  return `${value > 0 ? "+" : ""}${value.toFixed(3)}`;
}

function DeltaChart() {
  const min = -0.4;
  const max = 1.4;
  const position = (value: number) => ((value - min) / (max - min)) * 100;
  return (
    <div
      className="delta-chart"
      role="img"
      aria-label="Eight measured target-aware selection differences and 95 percent confidence intervals. No interval excludes zero."
    >
      <div className="delta-axis-title">
        Target-aware selection advantage, percentage points
      </div>
      <div className="delta-axis">
        <span>−0.4</span>
        <span>0</span>
        <span>+0.4</span>
        <span>+0.8</span>
        <span>+1.2</span>
        <span>+1.4</span>
      </div>
      {CELEBA_PRIMARY_RESULTS.map((row) => (
        <div className="delta-row" key={`${row.cap}-${row.condition}`}>
          <div>
            <strong>{row.condition.replace("Gaussian ", "")}</strong>
            <span>{row.cap} cap</span>
          </div>
          <div className="delta-track">
            <i className="zero-line" style={{ left: `${position(0)}%` }} />
            <i
              className="ci-line"
              style={{
                left: `${position(row.ciLow)}%`,
                width: `${Math.max(position(row.ciHigh) - position(row.ciLow), 0.4)}%`,
              }}
            />
            <b style={{ left: `${position(row.difference)}%` }} />
          </div>
          <span>
            {signed(row.difference)} [{row.ciLow.toFixed(3)},{" "}
            {row.ciHigh.toFixed(3)}]
          </span>
        </div>
      ))}
      <p>
        <Info size={17} />
        If an interval crosses or touches zero, the experiment does not provide
        clear evidence that target-aware selection is better.
      </p>
    </div>
  );
}

function LowerCapCard() {
  const rows = CELEBA_PRIMARY_RESULTS.filter((row) => row.cap === "lower");
  return (
    <article className="cap-results-card lower">
      <div className="cap-card-head">
        <div>
          <span>Lower memory cap</span>
          <h3>≈ 2.18 GB</h3>
        </div>
        <div>
          <strong>{CELEBA_CAPS.lower.eligibleCandidates}</strong>eligible
          candidates
        </div>
      </div>
      <code>{CELEBA_CAPS.lower.bytes.toLocaleString()} bytes</code>
      <p>
        Clean and target strategies sometimes selected different candidates, but
        target-test accuracy differed by at most{" "}
        <strong>0.402 percentage points.</strong>
      </p>
      <div
        className="comparison-table"
        role="table"
        aria-label="Lower cap measured comparisons"
      >
        {rows.map((row) => (
          <div className="comparison-entry" role="row" key={row.condition}>
            <div>
              <strong>{row.condition}</strong>
              <span className="measured-mini">Measured</span>
            </div>
            <div className="candidate-pair">
              <span>
                Clean <code>{row.cleanCandidate}</code>
                <b>{row.cleanAccuracy.toFixed(3)}%</b>
              </span>
              <span>
                Target <code>{row.targetCandidate}</code>
                <b>{row.targetAccuracy.toFixed(3)}%</b>
              </span>
            </div>
            <div className="comparison-delta">
              <strong>{signed(row.difference)} pp</strong>
              <span>
                95% CI [{row.ciLow.toFixed(3)}, {row.ciHigh.toFixed(3)}]
              </span>
            </div>
            <p>{row.interpretation}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

function HigherCapCard() {
  const rows = CELEBA_PRIMARY_RESULTS.filter((row) => row.cap === "higher");
  return (
    <article className="cap-results-card higher">
      <div className="cap-card-head">
        <div>
          <span>Higher memory cap</span>
          <h3>≈ 3.90 GB</h3>
        </div>
        <div>
          <strong>{CELEBA_CAPS.higher.eligibleCandidates}</strong>eligible
          candidates
        </div>
      </div>
      <code>{CELEBA_CAPS.higher.bytes.toLocaleString()} bytes</code>
      <div className="universal-winner">
        <span>Universal winner</span>
        <code>{CELEBA_CAPS.higher.universalWinner}</code>
        <div>
          <b>Vision NF4</b>
          <b>Connector NF4</b>
          <b>Language FP16</b>
        </div>
        <small>
          {CELEBA_CAPS.higher.winnerWeightBytes.toLocaleString()} bytes measured
          storage
        </small>
      </div>
      <div className="higher-results-list">
        {rows.map((row) => (
          <span key={row.condition}>
            <strong>{row.condition.replace("Gaussian ", "")}</strong>
            <b>{row.targetAccuracy.toFixed(3)}%</b>
            <small>difference 0</small>
          </span>
        ))}
      </div>
      <p>
        Clean, target, and mixed development strategies selected the same
        candidate. Therefore, there was no selection-transfer cost at this cap.
      </p>
    </article>
  );
}

function SelectionFlow() {
  const lowerRows = CELEBA_PRIMARY_RESULTS.filter((row) => row.cap === "lower");
  return (
    <div className="selection-flow-results">
      <div>
        <span>Lower cap · clean development</span>
        <code>{CELEBA_CAPS.lower.cleanWinner}</code>
        <small>chosen for every condition</small>
      </div>
      <div className="flow-conditions">
        {lowerRows.map((row) => (
          <span key={row.condition}>
            <b>{row.condition.replace("Gaussian ", "")}</b>
            <code>{row.targetCandidate}</code>
          </span>
        ))}
      </div>
      <div>
        <span>Higher cap · every strategy</span>
        <code>{CELEBA_CAPS.higher.universalWinner}</code>
        <small>same winner throughout</small>
      </div>
      <p>
        A changed selection does not necessarily produce a meaningful accuracy
        change. Several lower-cap candidates performed almost identically on the
        target test records.
      </p>
    </div>
  );
}

function StabilityChart() {
  return (
    <div className="stability-chart">
      <div className="stability-legend">
        <span>
          <i className="low" />
          Lower cap
        </span>
        <span>
          <i className="high" />
          Higher cap
        </span>
      </div>
      {CELEBA_SELECTION_STABILITY.lower.map(([label, low], index) => {
        const high = CELEBA_SELECTION_STABILITY.higher[index][1];
        return (
          <div className="stability-row" key={label}>
            <span>{label}</span>
            <div>
              <i className="low" style={{ width: `${low}%` }}>
                <b>{low.toFixed(1)}%</b>
              </i>
              <i className="high" style={{ width: `${high}%` }}>
                <b>{high.toFixed(1)}%</b>
              </i>
            </div>
          </div>
        );
      })}
      <p>
        The lower-cap winner was less stable: small changes in development
        identities could change which nearly tied candidate won. The higher-cap
        winner was highly stable. Selection instability does not automatically
        imply unstable test accuracy.
      </p>
    </div>
  );
}

function MixedHeatmap() {
  return (
    <div className="mixed-results">
      <div
        className="heatmap"
        role="table"
        aria-label="Lower-cap mixed-development target-test differences relative to clean selection"
      >
        <div className="heatmap-head">
          <span>Lower cap</span>
          <b>Mixed 25%</b>
          <b>Mixed 50%</b>
          <b>Mixed 75%</b>
        </div>
        {CELEBA_MIXED_RESULTS.map((row) => (
          <div className="heatmap-row" key={row.condition}>
            <strong>{row.condition}</strong>
            {row.values.map((value, index) => (
              <span
                className={
                  value < 0 ? "negative" : value > 0 ? "positive" : "zero"
                }
                key={index}
              >
                {signed(value)}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="higher-zero">
        <strong>Higher cap</strong>
        <span>Every mixed-development difference was 0.</span>
      </div>
      <p>
        No mixed-development strategy showed a reliable advantage. Every
        mixed-strategy confidence interval included zero.
      </p>
    </div>
  );
}

function CompletionStatus() {
  return (
    <div className="completion-grid">
      <article className="completion-card">
        <span className="measured-result-badge">
          CelebA experiment completed
        </span>
        <strong>100%</strong>
        <div className="complete-track">
          <i />
        </div>
        <p>
          {CELEBA_STATUS.completedPredictions.toLocaleString()} of{" "}
          {CELEBA_STATUS.totalPredictions.toLocaleString()} predictions complete
        </p>
        <ul>
          <li>
            <Check />
            Eight candidates completed
          </li>
          <li>
            <Check />
            5,510 predictions per candidate
          </li>
          <li>
            <Check />
            Zero missing variants
          </li>
          <li>
            <Check />
            Zero invalid answers
          </li>
          <li>
            <Check />
            Identical coverage across candidates
          </li>
        </ul>
      </article>
      <article className="project-state">
        <span>Project status</span>
        <div>
          <b>
            <Check />
            CelebA inference
          </b>
          <strong>Complete</strong>
        </div>
        <div>
          <b>
            <Check />
            CelebA M4 analysis
          </b>
          <strong>Complete</strong>
        </div>
        <div className="pending">
          <b>
            <CircleAlert />
            POPE-COCO inference & analysis
          </b>
          <strong>Pending</strong>
        </div>
        <div className="pending">
          <b>
            <CircleAlert />
            Overall project
          </b>
          <strong>In progress</strong>
        </div>
      </article>
    </div>
  );
}

export function CelebAResults() {
  return (
    <section className="celeba-results" id="celeba-results">
      <div className="results-heading">
        <p className="eyebrow">Completed CelebA experiment</p>
        <h2>Clean-development selection transferred well.</h2>
        <p>
          The 44,080-prediction sweep and grouped statistical analysis are
          complete. POPE-COCO remains pending.
        </p>
      </div>

      <article className="headline-finding">
        <span className="measured-result-badge">Measured result</span>
        <h3>
          Clean-development selection transferred well to the tested CelebA
          corruptions.
        </h3>
        <div>
          <p>
            At the lower memory cap, corrupted development data sometimes
            changed the selected precision configuration. The resulting
            target-test improvement was only{" "}
            <strong>0 to 0.402 percentage points.</strong>
          </p>
          <p>
            At the higher cap, clean, corrupted, and mixed strategies selected
            the same configuration for every condition.
          </p>
        </div>
        <footer>
          <ShieldCheck size={21} />
          <p>
            No primary confidence interval excluded zero. For the tested CelebA
            attributes, corruptions, model, caps, and sample size, target-aware
            selection did not provide a clear advantage.
          </p>
        </footer>
      </article>

      <CompletionStatus />

      <div className="cap-results-grid">
        <LowerCapCard />
        <HigherCapCard />
      </div>

      <div className="results-block">
        <div className="results-block-head">
          <span>Primary comparison</span>
          <h3>Measured differences remained near zero.</h3>
          <p>
            Points show target-aware selection minus clean selection on the same
            corrupted test records. Lines show 95% confidence intervals.
          </p>
        </div>
        <DeltaChart />
      </div>

      <div className="results-pair">
        <div className="results-block compact">
          <div className="results-block-head">
            <span>Selection flow</span>
            <h3>Different winner, nearly identical outcome.</h3>
          </div>
          <SelectionFlow />
        </div>
        <div className="results-block compact">
          <div className="results-block-head">
            <span>Selection stability</span>
            <h3>The higher-cap winner was much more stable.</h3>
          </div>
          <StabilityChart />
        </div>
      </div>

      <div className="results-block">
        <div className="results-block-head">
          <span>Mixed development</span>
          <h3>No mixture showed a reliable advantage.</h3>
          <p>
            Target-test difference relative to clean selection, in percentage
            points.
          </p>
        </div>
        <MixedHeatmap />
      </div>

      <div className="learn-section">
        <div className="results-block-head">
          <span>What did we learn?</span>
          <h3>Four conclusions from CelebA.</h3>
        </div>
        <div className="learn-grid">
          <article>
            <span>Clean selection transferred well</span>
            <p>
              Choosing with clean development images was sufficient for the
              tested darkness and blur conditions.
            </p>
          </article>
          <article>
            <span>Decisions changed, outcomes barely did</span>
            <p>
              At the lower cap, target data often selected another candidate,
              but test-accuracy changes were extremely small.
            </p>
          </article>
          <article>
            <span>More memory produced a stable choice</span>
            <p>
              At the higher cap, every strategy chose NF4 vision, NF4 connector,
              and FP16 language.
            </p>
          </article>
          <article>
            <span>The result is near-null</span>
            <p>
              No convincing target-selection advantage emerged.
              Condition-specific selection may be unnecessary for these CelebA
              conditions.
            </p>
          </article>
        </div>
        <details className="near-null">
          <summary>What does “near-null” mean?</summary>
          <p>
            A near-null result means the measured difference was close to zero
            and the uncertainty analysis did not support a clear advantage.
          </p>
          <p>
            It does not prove that the strategies are universally identical. It
            means we did not find a meaningful difference under the exact
            conditions tested.
          </p>
        </details>
      </div>

      <div className="status-and-remaining">
        <article>
          <span>Milestone status</span>
          {PROJECT_MILESTONES.map(([id, status]) => (
            <div key={id}>
              <b>{id}</b>
              <p>{status}</p>
            </div>
          ))}
        </article>
        <article>
          <span>What remains?</span>
          <ol>
            {REMAINING_WORK.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </article>
      </div>
    </section>
  );
}
