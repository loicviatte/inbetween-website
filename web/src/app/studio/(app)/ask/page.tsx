import { AskLocked } from "@/components/studio/ask/AskLocked";
import { AskView } from "@/components/studio/ask/AskView";
import { getLive } from "@/lib/studio/live";
import { monthLong, studioShortName } from "@/lib/studio/format";
import { getAskContext, getChat, getCoaches, getPlan, getStudio } from "@/lib/studio/data";

// Ask InBetween: an example on Studio Free (DST-AskLocked), the real thing on Pro (DST-AI).
export default async function AskPage({ searchParams }: { searchParams: Promise<{ q?: string; chat?: string }> }) {
  const sp = await searchParams;
  const [studio, plan, chat, ctx, coaches, live] = await Promise.all([
    getStudio(), getPlan(), getChat(sp.chat), getAskContext(), getCoaches(), getLive(),
  ]);

  if (plan.tier !== "studio_pro") {
    return <AskLocked example={chat} ctx={ctx} studioShort={studioShortName(studio.name)} />;
  }
  return (
    <AskView
      key={chat.id}
      chat={chat}
      ctx={ctx}
      coaches={coaches}
      monthName={monthLong(studio.month)}
      studioShort={studioShortName(studio.name)}
      asOf={studio.as_of}
      initialQuestion={sp.q?.slice(0, 200) ?? null}
      trialDaysLeft={plan.trial_days_left}
      live={!!live}
    />
  );
}
