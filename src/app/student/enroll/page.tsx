import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { serverGet } from "@/lib/api/server";
import type { Enrollment, Semester } from "@/types";
import { EnrollWizard } from "@/components/student/enroll-wizard";

export const metadata: Metadata = { title: "Enroll in a course" };

export default async function EnrollPage() {
  const [semesters, enrollments] = await Promise.all([
    serverGet<Semester[]>("/semesters"),
    serverGet<Enrollment[]>("/enrollments/my-enrollments"),
  ]);
  // Cancelled enrollments are left out so the student can enroll in that offering again.
  const enrolledOfferingIds = enrollments.filter((e) => e.status !== "CANCELLED").map((e) => e.offeringId);

  return (
    <>
      <PageHeader title="Enroll in a course" description="Pick a semester, choose an offering and reserve your seat in three steps." />
      <EnrollWizard semesters={semesters} enrolledOfferingIds={enrolledOfferingIds} />
    </>
  );
}