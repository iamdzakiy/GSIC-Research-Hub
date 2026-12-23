import { redirect } from "next/navigation";

/** The team deck moved into the shared one. Old links keep working. */
export default function OldTeamSwipe() {
  redirect("/swipe?deck=team");
}
