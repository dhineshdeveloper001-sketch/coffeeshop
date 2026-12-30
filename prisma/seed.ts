import { PrismaClient } from "@prisma/client";
import { SEED_PRODUCTS } from "../src/features/products/catalog-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Relax Point database...");

  for (const product of SEED_PRODUCTS) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        basePrice: product.basePrice,
        image: product.image,
        category: product.category,
        isAvailable: product.isAvailable,
      },
      create: {
        id: product.id,
        name: product.name,
        slug: product.slug,
        description: product.description,
        basePrice: product.basePrice,
        image: product.image,
        category: product.category,
        isAvailable: product.isAvailable,
      },
    });
  }

  console.log(`Seeded ${SEED_PRODUCTS.length} products successfully.`);
  console.log("Note: No fabricated customer testimonials are seeded by design.");
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
