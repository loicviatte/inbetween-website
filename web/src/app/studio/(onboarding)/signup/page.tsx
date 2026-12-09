import type { Metadata } from "next";
import { SignupView } from "@/components/studio/onboarding/SignupView";

export const metadata: Metadata = { title: "Create your studio account · InBetween Studio" };

export default function SignupPage() {
  return <SignupView />;
}
