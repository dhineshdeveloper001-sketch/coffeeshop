import {
  prisma,
  isDatabaseAvailable,
  markDatabaseAvailable,
  markDatabaseUnavailable,
  withDatabaseTimeout,
} from "@/lib/prisma";
import { SEED_PRODUCTS } from "@/features/products/catalog-data";
import type { ProductDTO } from "@/types";

export async function getAvailableProducts(): Promise<ProductDTO[]> {
  if (!isDatabaseAvailable()) {
    return SEED_PRODUCTS.filter((p) => p.isAvailable);
  }

  try {
    const products = await withDatabaseTimeout(
      prisma.product.findMany({
        where: { isAvailable: true },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          basePrice: true,
          image: true,
          category: true,
          isAvailable: true,
        },
      }),
    );

    markDatabaseAvailable();

    if (products.length === 0) {
      return SEED_PRODUCTS.filter((p) => p.isAvailable);
    }

    return products;
  } catch {
    markDatabaseUnavailable();
    return SEED_PRODUCTS.filter((p) => p.isAvailable);
  }
}

export async function getProductsByIds(ids: string[]): Promise<Map<string, ProductDTO>> {
  const uniqueIds = Array.from(new Set(ids));
  const map = new Map<string, ProductDTO>();

  if (uniqueIds.length === 0) return map;

  if (isDatabaseAvailable()) {
    try {
      const rows = await withDatabaseTimeout(
        prisma.product.findMany({
          where: { id: { in: uniqueIds }, isAvailable: true },
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            basePrice: true,
            image: true,
            category: true,
            isAvailable: true,
          },
        }),
      );
      markDatabaseAvailable();
      for (const row of rows) {
        map.set(row.id, row);
      }
      if (map.size > 0) return map;
    } catch {
      markDatabaseUnavailable();
    }
  }

  for (const p of SEED_PRODUCTS) {
    if (uniqueIds.includes(p.id) && p.isAvailable) {
      map.set(p.id, p);
    }
  }

  return map;
}
