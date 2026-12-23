import type { Metadata } from "next";
import PageHero from "@/components/hub/PageHero";
import StoryForm from "@/components/hub/StoryForm";

export const metadata: Metadata = { title: "Tulis ceritamu · GSIC Hub" };

export default function WriteStoryPage() {
  return (
    <div lang="id">
      <PageHero compact kicker="Cerita Lolos" title="Tulis ceritamu">Tiga bagian pendek saja. Admin membacanya dulu sebelum tampil.</PageHero>
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6"><StoryForm /></main>
    </div>
  );
}
