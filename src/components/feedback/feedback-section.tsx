"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Coffee,
  Quote,
  Sparkles,
  Star,
} from "lucide-react";
import { EditorialTilt3D } from "@/components/ui/editorial-tilt-3d";
import type { FeedbackDTO } from "@/types";

interface FeedbackSectionProps {
  initialFeedback: FeedbackDTO[];
}

const RATING_LABELS: Record<number, string> = {
  1: "Under-extracted",
  2: "Mild",
  3: "Balanced",
  4: "Smooth & Rich",
  5: "Golden Crema",
};

const QUICK_TAGS = [
  "Velvet Crema",
  "Dark Cacao",
  "Caramel Finish",
  "Silky Microfoam",
  "Cozy Roastery",
  "Fast Pour",
];

type FilterMode = "ALL" | "5" | "4" | "LOW";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "C";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function FeedbackSection({ initialFeedback }: FeedbackSectionProps) {
  const [entries, setEntries] = useState<FeedbackDTO[]>(initialFeedback);
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [filter, setFilter] = useState<FilterMode>("ALL");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const activeRating = hoveredRating ?? rating;

  const avgRating = useMemo(() => {
    if (entries.length === 0) return 0;
    return entries.reduce((acc, e) => acc + e.rating, 0) / entries.length;
  }, [entries]);

  const distribution = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const e of entries) {
      counts[e.rating] = (counts[e.rating] ?? 0) + 1;
    }
    return counts;
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (filter === "5") return entries.filter((e) => e.rating === 5);
    if (filter === "4") return entries.filter((e) => e.rating === 4);
    if (filter === "LOW") return entries.filter((e) => e.rating <= 3);
    return entries;
  }, [entries, filter]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (customerName.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }

    const tagPrefix =
      selectedTags.length > 0 ? `[${selectedTags.join(" · ")}] ` : "";
    const composedMessage = `${tagPrefix}${message.trim()}`.trim();

    if (composedMessage.length < 8) {
      setError(
        "Please write a short tasting note or pick a tag (at least 8 characters).",
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          rating,
          message: composedMessage,
          website,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        message?: string;
        feedback?: FeedbackDTO;
        isApproved?: boolean;
      };

      if (!response.ok) {
        setError(data.error ?? "Unable to submit review right now.");
        return;
      }

      if (data.feedback && data.isApproved) {
        setEntries((prev) => [data.feedback!, ...prev]);
      }

      setSuccessMsg(data.message ?? "Thank you for your tasting note.");
      setCustomerName("");
      setRating(5);
      setSelectedTags([]);
      setMessage("");
      setWebsite("");
    } catch {
      setError("Network error while submitting review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="feedback"
      aria-labelledby="feedback-heading"
      className="relative bg-[#130D0A]/88 py-16 sm:py-24 lg:py-28 border-t border-[#E8B77C]/15"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Top Coffee Tasting Header + Espresso Meter Card */}
        <div className="mb-12 sm:mb-14 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-[#D9A162]/30 bg-[#1B130E] px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.24em] text-[#E7B980]">
              <Coffee className="h-3.5 w-3.5 text-[#D9A162]" strokeWidth={1.8} />
              Tasting Notes &amp; Reviews
            </p>
            <h2
              id="feedback-heading"
              className="mt-4 font-serif text-3xl sm:text-5xl font-medium leading-[1.05] text-[#FAF3E6]"
            >
              How was your <span className="italic font-normal text-[#D9A162]">brew?</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#C9B8A3]">
              Rate your roast, pick your tasting notes, and leave a note in the
              Relax Point coffee journal.
            </p>
          </div>

          {/* Coffee Cup Score Card */}
          <div className="flex w-full lg:w-auto flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6 rounded-2xl border border-[#E8B77C]/20 bg-gradient-to-br from-[#211610] via-[#17110D] to-[#110C09] p-4 sm:p-6 min-w-0 sm:min-w-[360px] shadow-[0_18px_46px_rgba(0,0,0,0.45)]">
            <div className="shrink-0">
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif text-4xl font-medium tabular-nums text-[#FAF3E6]">
                  {entries.length > 0 ? avgRating.toFixed(1) : "—"}
                </span>
                <span className="text-xs text-[#C9B8A3]">/ 5.0</span>
              </div>
              <div className="mt-1.5 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((cup) => (
                  <Coffee
                    key={cup}
                    className={`h-3.5 w-3.5 ${
                      entries.length > 0 && cup <= Math.round(avgRating)
                        ? "text-[#D9A162]"
                        : "text-[#C9B8A3]/30"
                    }`}
                    strokeWidth={2}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-[10px] uppercase tracking-[0.18em] text-[#C9B8A3]">
                {entries.length} {entries.length === 1 ? "Cup Reviewed" : "Cups Reviewed"}
              </p>
            </div>

            <div className="w-full sm:flex-1 space-y-1.5 border-t sm:border-t-0 sm:border-l border-[#E8B77C]/15 pt-4 sm:pt-0 sm:pl-5">
              {[5, 4, 3, 2, 1].map((s) => {
                const count = distribution[s] ?? 0;
                const pct = entries.length > 0 ? (count / entries.length) * 100 : 0;
                return (
                  <div key={s} className="flex items-center gap-2 text-[11px]">
                    <span className="w-3 tabular-nums text-[#C9B8A3]">{s}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#0E0A08]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#A8723E] to-[#E7B980] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-4 text-right tabular-nums text-[#C9B8A3]/75">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Roaster's Tasting Note Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-[#E8B77C]/20 bg-gradient-to-b from-[#201610] to-[#140E0B] p-5 sm:p-7 space-y-5 shadow-[0_22px_55px_rgba(0,0,0,0.5)]"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#E8B77C]/12 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D9A162]/35 bg-[#D9A162]/12">
                    <Coffee className="h-4 w-4 text-[#D9A162]" strokeWidth={1.8} />
                  </span>
                  <div>
                    <h3 className="font-serif text-xl text-[#FAF3E6] leading-tight">
                      Tasting Card
                    </h3>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9B8A3]">
                      Relax Point Journal
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#D9A162]/12 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#E7B980]">
                  <Sparkles className="h-3 w-3" strokeWidth={1.8} />
                  Roast Log
                </span>
              </div>

              {/* Honeypot spam trap */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="feedback-website">Website</label>
                <input
                  id="feedback-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {/* Name */}
              <div>
                <label
                  htmlFor="feedback-name"
                  className="block text-[11px] uppercase tracking-[0.18em] text-[#C9B8A3] mb-2"
                >
                  Guest Name
                </label>
                <input
                  id="feedback-name"
                  type="text"
                  required
                  maxLength={60}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Ananya Rao"
                  className="h-11 w-full rounded-xl border border-[#E8B77C]/20 bg-[#0E0A08] px-4 text-sm text-[#FAF3E6] placeholder:text-[#C9B8A3]/40 transition-colors focus:border-[#D9A162] focus:outline-none"
                />
              </div>

              {/* Coffee Cup / Roast Rating Picker */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#C9B8A3]">
                    Roast Rating
                  </span>
                  <span className="text-xs font-medium text-[#E7B980]">
                    {RATING_LABELS[activeRating]} · {activeRating}/5
                  </span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Coffee rating"
                  className="grid grid-cols-5 gap-2"
                >
                  {[1, 2, 3, 4, 5].map((cup) => {
                    const filled = cup <= activeRating;
                    return (
                      <button
                        key={cup}
                        type="button"
                        role="radio"
                        aria-checked={rating === cup}
                        aria-label={`${cup} cup${cup > 1 ? "s" : ""}`}
                        onMouseEnter={() => setHoveredRating(cup)}
                        onMouseLeave={() => setHoveredRating(null)}
                        onClick={() => setRating(cup)}
                        className={`flex h-11 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                          filled
                            ? "border-[#D9A162]/70 bg-[#D9A162]/18 scale-[1.03]"
                            : "border-[#E8B77C]/15 bg-[#0E0A08] hover:border-[#D9A162]/45"
                        }`}
                      >
                        <Coffee
                          className={`h-4 w-4 transition-colors ${
                            filled ? "text-[#E7B980]" : "text-[#C9B8A3]/35"
                          }`}
                          strokeWidth={filled ? 2.2 : 1.6}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Flavor / Tasting Note Tags */}
              <div>
                <span className="block text-[11px] uppercase tracking-[0.18em] text-[#C9B8A3] mb-2">
                  Tasting Notes (Optional)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TAGS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`inline-flex h-8 items-center rounded-full border px-3 text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? "border-[#D9A162] bg-[#D9A162] text-[#0E0A08]"
                            : "border-[#E8B77C]/18 bg-[#0E0A08] text-[#C9B8A3] hover:border-[#D9A162]/55 hover:text-[#FAF3E6]"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="feedback-message"
                  className="block text-[11px] uppercase tracking-[0.18em] text-[#C9B8A3] mb-2"
                >
                  Your Tasting Note
                </label>
                <textarea
                  id="feedback-message"
                  required
                  rows={4}
                  maxLength={540}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe the aroma, crema, sweetness, or your favorite coffee pour..."
                  className="w-full resize-y rounded-xl border border-[#E8B77C]/20 bg-[#0E0A08] px-4 py-3 text-sm text-[#FAF3E6] placeholder:text-[#C9B8A3]/40 transition-colors focus:border-[#D9A162] focus:outline-none"
                />
                <p className="mt-1 text-right text-[11px] tabular-nums text-[#C9B8A3]/65">
                  {message.length} / 540
                </p>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-400/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200"
                >
                  {error}
                </p>
              )}

              {successMsg && (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-[#D9A162]/45 bg-[#D9A162]/12 px-4 py-2.5 text-xs text-[#FAF3E6]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A162]"
                    strokeWidth={1.8}
                  />
                  <span>{successMsg}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D9A162] text-xs font-bold uppercase tracking-[0.2em] text-[#0E0A08] transition-colors hover:bg-[#E7B980] shadow-[0_8px_28px_rgba(217,161,98,0.28)] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                <Coffee className="h-4 w-4" strokeWidth={2.2} />
                {submitting ? "Brewing..." : "Post Tasting Note"}
              </button>
            </form>
          </div>

          {/* Coffee Journal Review Cards */}
          <div className="lg:col-span-7 flex flex-col">
            {entries.length > 0 && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "ALL", label: `All (${entries.length})` },
                    { id: "5", label: `5 Cups (${distribution[5]})` },
                    { id: "4", label: `4 Cups (${distribution[4]})` },
                    {
                      id: "LOW",
                      label: `≤ 3 Cups (${distribution[3] + distribution[2] + distribution[1]})`,
                    },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`h-8 rounded-full border px-3.5 text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-[#D9A162] bg-[#D9A162] text-[#0E0A08]"
                          : "border-[#E8B77C]/18 bg-[#18120F] text-[#C9B8A3] hover:border-[#D9A162]/50 hover:text-[#FAF3E6]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}

            {entries.length === 0 ? (
              <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#E8B77C]/25 bg-gradient-to-b from-[#1C140F]/85 to-[#120D0A]/85 p-10 text-center">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-[#D9A162]/40 bg-[#D9A162]/12 shadow-[0_0_32px_rgba(217,161,98,0.2)]">
                  <Coffee className="h-7 w-7 text-[#E7B980]" strokeWidth={1.6} />
                </div>
                <h3 className="mt-5 font-serif text-2xl sm:text-3xl text-[#FAF3E6]">
                  Fresh pot, blank journal
                </h3>
                <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-[#C9B8A3]">
                  We never publish fake testimonials. Tap a tasting note below
                  to be the first coffee lover to sign the Relax Point journal.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {QUICK_TAGS.slice(0, 3).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        if (!selectedTags.includes(tag)) toggleTag(tag);
                        document.getElementById("feedback-name")?.focus();
                      }}
                      className="rounded-full border border-[#D9A162]/40 bg-[#D9A162]/10 px-3.5 py-1.5 text-[11px] font-medium text-[#E7B980] hover:bg-[#D9A162] hover:text-[#0E0A08] transition-colors cursor-pointer"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
                <Link
                  href="/order"
                  className="mt-8 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D9A162] hover:text-[#FAF3E6] transition-colors"
                >
                  Order a fresh cup
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                </Link>
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#E8B77C]/20 bg-[#18120F]/70 p-8 text-center">
                <p className="text-sm text-[#C9B8A3]">
                  No tasting notes match this filter yet.
                </p>
                <button
                  type="button"
                  onClick={() => setFilter("ALL")}
                  className="mt-3 text-xs font-medium uppercase tracking-[0.16em] text-[#D9A162] hover:underline cursor-pointer"
                >
                  Show all notes
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {filteredEntries.map((entry) => (
                  <EditorialTilt3D
                    key={entry.id}
                    maxTilt={4}
                    className="rounded-2xl overflow-hidden"
                  >
                    <article className="flex h-full flex-col justify-between rounded-2xl border border-[#E8B77C]/18 bg-gradient-to-b from-[#201610]/95 to-[#140E0B]/95 p-5 sm:p-6 transition-colors hover:border-[#D9A162]/45">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div
                            className="flex items-center gap-1"
                            aria-label={`Rated ${entry.rating} out of 5`}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-3.5 w-3.5 ${
                                  star <= entry.rating
                                    ? "fill-[#D9A162] text-[#D9A162]"
                                    : "text-[#C9B8A3]/25"
                                }`}
                                strokeWidth={1.6}
                              />
                            ))}
                          </div>
                          <Quote
                            className="h-4 w-4 text-[#D9A162]/45"
                            strokeWidth={1.6}
                          />
                        </div>
                        <p className="mt-4 break-words text-sm leading-relaxed text-[#EFE4D3]">
                          &ldquo;{entry.message}&rdquo;
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E8B77C]/12 pt-3.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D9A162]/45 bg-[#D9A162]/14 text-[11px] font-bold text-[#E7B980]">
                            {getInitials(entry.customerName)}
                          </span>
                          <span className="truncate text-xs font-medium text-[#FAF3E6]">
                            {entry.customerName}
                          </span>
                        </div>
                        <time
                          dateTime={entry.createdAt}
                          className="shrink-0 text-[11px] text-[#C9B8A3]/75"
                        >
                          {new Date(entry.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </time>
                      </div>
                    </article>
                  </EditorialTilt3D>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
