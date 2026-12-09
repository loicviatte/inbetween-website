import { notFound } from "next/navigation";
import { StudentDetailView } from "@/components/studio/students/StudentDetailView";
import { getStudent, getStudio } from "@/lib/studio/data";

// One student. Students of a private coach have no page: the data layer has no id for them.
export default async function StudentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [studio, student] = await Promise.all([getStudio(), getStudent(id)]);
  if (!student) notFound();
  return <StudentDetailView student={student} asOf={studio.as_of} month={studio.month} />;
}
