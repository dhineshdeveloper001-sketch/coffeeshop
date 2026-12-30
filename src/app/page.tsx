import { HeroSection } from "@/components/hero/hero-section";
import { CoffeeStorySection } from "@/components/storytelling/coffee-story";
import { CoffeeUniverse } from "@/components/storytelling/coffee-universe";
import { FeedbackSection } from "@/components/feedback/feedback-section";
import { ClosingWordmark } from "@/components/footer/closing-wordmark";
import { getApprovedFeedback } from "@/services/feedback.service";

export const revalidate = 60;

export default async function HomePage() {
  const feedback = await getApprovedFeedback(8);

  return (
    <>
      <HeroSection />
      <CoffeeStorySection />
      <CoffeeUniverse />
      <FeedbackSection initialFeedback={feedback} />
      <ClosingWordmark />
    </>
  );
}
