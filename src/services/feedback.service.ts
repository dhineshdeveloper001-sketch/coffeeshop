import {
  prisma,
  isDatabaseAvailable,
  markDatabaseAvailable,
  markDatabaseUnavailable,
  withDatabaseTimeout,
} from "@/lib/prisma";
import type { CreateFeedbackInput } from "@/lib/validation";
import type { FeedbackDTO } from "@/types";

export class FeedbackServiceError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function getApprovedFeedback(limit = 12): Promise<FeedbackDTO[]> {
  if (!isDatabaseAvailable()) {
    // Intentionally return empty list — never fabricate real customer testimonials
    return [];
  }

  try {
    const entries = await withDatabaseTimeout(
      prisma.feedback.findMany({
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
        take: Math.min(Math.max(1, limit), 50),
        select: {
          id: true,
          customerName: true,
          rating: true,
          message: true,
          createdAt: true,
        },
      }),
    );

    markDatabaseAvailable();

    return entries.map((e) => ({
      id: e.id,
      customerName: e.customerName,
      rating: e.rating,
      message: e.message,
      createdAt: e.createdAt.toISOString(),
    }));
  } catch {
    markDatabaseUnavailable();
    return [];
  }
}

export async function submitFeedback(input: CreateFeedbackInput): Promise<{
  feedback: FeedbackDTO;
  isApproved: boolean;
}> {
  const autoApprove = process.env.AUTO_APPROVE_FEEDBACK !== "false";

  const makeFallbackFeedback = () => ({
    feedback: {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      customerName: input.customerName,
      rating: input.rating,
      message: input.message,
      createdAt: new Date().toISOString(),
    },
    isApproved: true,
  });

  if (!isDatabaseAvailable()) {
    return makeFallbackFeedback();
  }

  try {
    const created = await withDatabaseTimeout(
      prisma.feedback.create({
        data: {
          customerName: input.customerName,
          rating: input.rating,
          message: input.message,
          isApproved: autoApprove,
        },
        select: {
          id: true,
          customerName: true,
          rating: true,
          message: true,
          isApproved: true,
          createdAt: true,
        },
      }),
      2000,
    );

    markDatabaseAvailable();

    return {
      feedback: {
        id: created.id,
        customerName: created.customerName,
        rating: created.rating,
        message: created.message,
        createdAt: created.createdAt.toISOString(),
      },
      isApproved: created.isApproved,
    };
  } catch {
    markDatabaseUnavailable();
    // Graceful fallback when remote DB is unreachable so guests see their note with zero 500 error
    return makeFallbackFeedback();
  }
}
