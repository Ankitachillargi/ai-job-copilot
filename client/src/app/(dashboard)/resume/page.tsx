import { redirect } from "next/navigation";

// Legacy route preserved: /resume now lives at /resumes.
export default function LegacyResumePage() {
  redirect("/resumes");
}
