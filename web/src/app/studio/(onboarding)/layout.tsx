import { OnboardingShell, type SetupState } from "@/components/studio/onboarding/OnboardingShell";
import { STYLE_LABEL } from "@/lib/studio/constants";
import { getOnboarding, getStudio } from "@/lib/studio/data";

// Sign-up and studio set-up: no sidebar. The first answers come from the data layer
// (the "new" demo studio); the rest is kept in the browser tab while the owner goes through.
export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const [studio, onboarding] = await Promise.all([getStudio(), getOnboarding()]);
  const me = onboarding?.coaches.find((c) => c.full_name === studio.owner.full_name);
  const others = onboarding?.coaches.filter((c) => c !== me) ?? [];
  const initial: SetupState = {
    studioName: studio.name,
    city: studio.city,
    styles: [...studio.class_tags, ...(studio.class_tags.includes("Juniors") ? [] : ["Juniors"])],
    coachesRange: 1,
    studentsRange: 1,
    booking: null,
    myStyle: me?.styles[0] ? STYLE_LABEL[me.styles[0]] : "Latin",
    mySharing: "shares_details",
    invites: others.map((c, i) => ({
      id: c.id,
      name: c.full_name,
      email: c.email,
      style: c.styles[0] ? STYLE_LABEL[c.styles[0]] : i === 1 ? "Juniors" : "Latin",
    })),
    premium: false,
  };
  return (
    <OnboardingShell studio={studio} initial={initial}>
      {children}
    </OnboardingShell>
  );
}
