import type { Metadata } from "next";
import PageHero from "@/components/hub/PageHero";
import StoryForm from "@/components/hub/StoryForm";
import { T } from "@/lib/text";

export const metadata: Metadata = { robots: { index: false }, title: T.stories.writeMeta };

export default function WriteStoryPage() {
  return (
    <div>
      <PageHero compact kicker={T.home.stories} title={T.stories.write}>{T.stories.writeIntro}</PageHero>
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6"><StoryForm /></main>
    </div>
  );
}
