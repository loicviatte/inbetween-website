import { NewStudioView } from "@/components/studio/overview/NewStudioView";
import { OverviewView } from "@/components/studio/overview/OverviewView";
import { getAskSuggestions, getOnboarding, getOverview, getPlan, getStudio } from "@/lib/studio/data";

// Overview: the studio's month (DST-Overview), or the set-up screen while the
// studio has no recorded lessons yet (DST-NewStudio).
export default async function OverviewPage() {
  const [studio, plan, overview, onboarding, suggestions] = await Promise.all([
    getStudio(),
    getPlan(),
    getOverview("month"),
    getOnboarding(),
    getAskSuggestions(),
  ]);

  if (!overview && onboarding) {
    return <NewStudioView studio={studio} onboarding={onboarding} suggestions={suggestions} />;
  }
  if (!overview) return null;

  return <OverviewView studio={studio} overview={overview} isPro={plan.tier === "studio_pro"} suggestions={suggestions} />;
}
