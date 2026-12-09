import { CheckoutView } from "@/components/studio/plans/CheckoutView";
import { getCoaches, getStudentStats, getStudio } from "@/lib/studio/data";

export default async function CheckoutPage() {
  const [studio, coaches, stats] = await Promise.all([getStudio(), getCoaches(), getStudentStats()]);
  return <CheckoutView studio={studio} coaches={coaches.length} students={stats.total} />;
}
