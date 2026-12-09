import { AskLocked } from "@/components/studio/ask/AskLocked";
import { AskView } from "@/components/studio/ask/AskView";
import { monthLong, studioShortName } from "@/lib/studio/format";
import { getAskContext, getChat, getCoaches, getPlan, getStudio } from "@/lib/studio/data";

// Ask InBetween: an example on Studio Free (DST-AskLocked), the real thing on Pro (DST-AI).
export default async function AskPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const sp = await searchParams;
  const [studio, plan, chat, ctx, coaches] = await Promise.all([getStudio(), getPlan(), getChat(), getAskContext(), getCoaches()]);

  if (plan.tier !== "studio_pro") {
    return <AskLocked example={chat} ctx={ctx} studioShort={studioShortName(studio.name)} />;
  }
  return (
    <AskView
      chat={chat}
      ctx={ctx}
      coaches={coaches}
      monthName={monthLong(studio.month)}
      asOf={studio.as_of}
      initialQuestion={sp.q?.slice(0, 200) ?? null}
      trialDaysLeft={plan.trial_days_left}
    />
  );
}
