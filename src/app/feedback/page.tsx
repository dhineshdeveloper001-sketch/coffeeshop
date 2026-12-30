import type { Metadata } from "next";
import { FeedbackSection } from "@/components/feedback/feedback-section";
import { ClosingWordmark } from "@/components/footer/closing-wordmark";
import { getApprovedFeedback } from "@/services/feedback.service";

export const metadata: Metadata = {
  title: "Guest Feedback — Relax Point",
  description:
    "Read approved guest notes and share your own experience at Relax Point.",
};

export const revalidate = 60;

export default async function FeedbackPage() {
  const feedback = await getApprovedFeedback(24);

  return (
    <div className="pt-20">
      <div className="border-b border-[#F2E9D8]/10 bg-[#17110E]/75 px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#C18A52]">
            Guest Book · Chennai Roastery
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-6xl font-medium leading-[0.95] tracking-[-0.02em] text-[#F2E9D8]">
            Notes &amp; <span className="italic font-normal text-[#C18A52]">Reflections</span>
          </h1>
        </div>
      </div>

      <FeedbackSection initialFeedback={feedback} />
      <ClosingWordmark />
    </div>
  );
}
