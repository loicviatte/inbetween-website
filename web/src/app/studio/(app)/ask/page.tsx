import { AskLocked } from "@/components/studio/ask/AskLocked";
import { Sparkles } from "lucide-react";
import { AskView } from "@/components/studio/ask/AskView";
import { EmptyState, PageHeader } from "@/components/studio/ui";
import { getLive } from "@/lib/studio/live";
import { monthLong, studioShortName } from "@/lib/studio/format";
import { getAskContext, getChat, getCoaches, getPlan, getStudio } from "@/lib/studio/data";

// Ask InBetween: an example on Studio Free (DST-AskLocked), the real thing on Pro (DST-AI).
export default async function AskPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const sp = await searchParams;
  const [studio, plan, chat, ctx, coaches] = await Promise.all([getStudio(), getPlan(), getChat(), getAskContext(), getCoaches()]);

  if (plan.tier !== "studio_pro") {
    return <AskLocked example={chat} ctx={ctx} studioShort={studioShortName(studio.name)} />;
  }
  if (await getLive()) {
    return (
      <>
        <PageHeader title="Ask InBetween" />
        <EmptyState
          icon={<Sparkles size={18} aria-hidden />}
          title="Coming soon for your studio"
          body="Ask anything about your studio's progress and get answers from your own lessons and practice. We are switching it on for real studios next."
        />
      </>
    );
  }
  return (
    <AskView
      chat={chat}
      ctx={ctx}
      coaches={coaches}
      monthName={monthLong(studio.month)}
      studioShort={studioShortName(studio.name)}
      asOf={studio.as_of}
      initialQuestion={sp.q?.slice(0, 200) ?? null}
      trialDaysLeft={plan.trial_days_left}
    />
  );
}
