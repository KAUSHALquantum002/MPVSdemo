import { useEffect } from "react";
import { Hero } from "@/components/sections/Hero";
import { WhyThisMatters } from "@/components/sections/WhyThisMatters";
import { ModelComponents } from "@/components/sections/ModelComponents";
import { PrecisionFormats } from "@/components/sections/PrecisionFormats";
import { PrecisionAllocatorSection } from "@/components/sections/PrecisionAllocatorSection";
import { QuantizationAudit } from "@/components/sections/QuantizationAudit";
import { Datasets } from "@/components/sections/Datasets";
import { SplitBeforeCorruption } from "@/components/sections/SplitBeforeCorruption";
import { ManifestSection } from "@/components/sections/ManifestSection";
import { CorruptionLab } from "@/components/sections/CorruptionLab";
import { AnswerabilityReview } from "@/components/sections/AnswerabilityReview";
import { PilotResults } from "@/components/sections/PilotResults";
import { AnswerParser } from "@/components/sections/AnswerParser";
import { CacheResume } from "@/components/sections/CacheResume";
import { DevVsTestVault } from "@/components/sections/DevVsTestVault";
import { SelectionStrategies } from "@/components/sections/SelectionStrategies";
import { PrimaryMeasurement } from "@/components/sections/PrimaryMeasurement";
import { UncertaintySection } from "@/components/sections/UncertaintySection";
import { HypotheticalDemo } from "@/components/sections/HypotheticalDemo";
import { ComponentSensitivity } from "@/components/sections/ComponentSensitivity";
import { MilestoneTimeline } from "@/components/sections/MilestoneTimeline";
import { SafetyChecklist } from "@/components/sections/SafetyChecklist";
import { CodeArchitectureMap } from "@/components/sections/CodeArchitectureMap";
import { ReproducibilityFingerprint } from "@/components/sections/ReproducibilityFingerprint";
import { Limitations } from "@/components/sections/Limitations";
import { FutureScope } from "@/components/sections/FutureScope";
import { GlossarySection } from "@/components/sections/GlossarySection";
import { LaypersonSummary } from "@/components/sections/LaypersonSummary";
import { consumePendingAnchor, scrollToId } from "@/lib/anchorNav";

export default function GuidedStory() {
  useEffect(() => {
    const id = consumePendingAnchor();
    if (id) window.setTimeout(() => scrollToId(id), 80);
  }, []);
  return (
    <main>
      <Hero />
      <WhyThisMatters />
      <ModelComponents />
      <PrecisionFormats />
      <PrecisionAllocatorSection />
      <QuantizationAudit />
      <Datasets />
      <SplitBeforeCorruption />
      <ManifestSection />
      <CorruptionLab />
      <AnswerabilityReview />
      <PilotResults />
      <AnswerParser />
      <CacheResume />
      <DevVsTestVault />
      <SelectionStrategies />
      <PrimaryMeasurement />
      <UncertaintySection />
      <HypotheticalDemo />
      <ComponentSensitivity />
      <MilestoneTimeline />
      <SafetyChecklist />
      <CodeArchitectureMap />
      <ReproducibilityFingerprint />
      <Limitations />
      <FutureScope />
      <GlossarySection />
      <LaypersonSummary />
    </main>
  );
}
