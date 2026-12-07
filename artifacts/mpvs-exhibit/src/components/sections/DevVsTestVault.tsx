import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Ban, CheckCircle2, FlaskConical, Lock, LockOpen, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionShell } from "@/components/story-b/SectionShell";
import { DEV_ROOM_MAY, TEST_VAULT_MAY_NOT } from "@/data/storyB";

export function DevVsTestVault() {
  const [frozen, setFrozen] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const reduce = useReducedMotion();
  return (
    <SectionShell id="dev-vs-test" number={15} kicker="Two rooms" title="Development selection versus test evaluation"
      intro="Choices happen in one room. Judgement happens in another, and its door stays locked until every choice is written down.">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border-2 border-dev/60 bg-dev/5 p-5">
          <div className="mb-3 flex items-center gap-2 text-dev"><FlaskConical className="h-5 w-5" aria-hidden /><h3 className="text-lg font-semibold">Room 1: Development laboratory</h3></div>
          <p className="mb-2 text-sm text-muted-foreground">The researcher may:</p>
          <ul className="space-y-1.5 text-sm">{DEV_ROOM_MAY.map((m) => <li key={m} className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-measured" aria-hidden />{m}</li>)}</ul>
          <Button className="no-print mt-5" data-testid="button-freeze-selection" disabled={frozen} onClick={() => { setFrozen(true); setBlocked(false); }}>
            {frozen ? "Selection frozen" : "Freeze selection"}
          </Button>
        </div>
        <motion.div animate={blocked && !reduce ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }} transition={{ duration: 0.4 }}
          className={`relative rounded-xl border-2 p-5 ${frozen ? "border-test/70 bg-test/5" : "border-border bg-background/60"}`}>
          <div className="mb-3 flex items-center gap-2 text-test">
            {frozen ? <LockOpen className="h-5 w-5" aria-hidden /> : <Lock className="h-5 w-5" aria-hidden />}
            <h3 className="text-lg font-semibold">Room 2: {frozen ? "Test vault (open)" : "Locked test vault"}</h3>
          </div>
          <p className="mb-2 text-sm text-muted-foreground">The researcher may not:</p>
          <ul className="space-y-1.5 text-sm">{TEST_VAULT_MAY_NOT.map((m) => <li key={m} className="flex gap-2"><Ban className="h-4 w-4 shrink-0 text-warning" aria-hidden />{m}</li>)}</ul>
          <div className="no-print mt-5 flex flex-wrap gap-2">
            {!frozen ? (
              <Button variant="outline" className="border-warning/60 text-warning" data-testid="button-try-cheat" onClick={() => setBlocked(true)}>
                <ShieldAlert className="mr-1 h-4 w-4" aria-hidden />Try to cheat: peek at test accuracy
              </Button>
            ) : (
              <Button variant="ghost" data-testid="button-relock" onClick={() => setFrozen(false)}>Reset demo</Button>
            )}
          </div>
          <div aria-live="assertive" className="mt-4">
            {blocked && !frozen ? (
              <p role="alert" className="rounded-lg border-2 border-warning bg-warning/15 p-3 font-semibold text-warning">Blocked: test data cannot be used for model selection.</p>
            ) : null}
            {frozen ? (
              <p className="rounded-lg border border-test/60 bg-test/10 p-3 text-sm">
                The vault opens only after selection is frozen. Each strategy's frozen winner is evaluated once on test data. Final test results are not yet available — see the progress board above.
              </p>
            ) : null}
          </div>
        </motion.div>
      </div>
    </SectionShell>
  );
}
