export const runtime  = "nodejs"
import { prisma } from "@/lib/prisma"
import { run } from "node:test";

type FakeProduct = {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  image: string;
};

export async function POST() {
  try {
    const res = await fetch("https://fakestoreapi.com/products");

    if (!res.ok) {
      return Response.json(
        { error: "Failed to fetch products" },
        { status: 500 }
      );
    }

    const products: FakeProduct[] = await res.json();
    const rProducts = products.slice(0, 20);

    for (const p of rProducts) {
      await prisma.product.upsert({
        where: { id: p.id },
        update: {
          title: p.title,
          description: p.description,
          price: p.price,
          category: p.category,
          image: p.image,
        },
        create: {
          id: p.id,
          title: p.title,
          description: p.description,
          price: p.price,
          category: p.category,
          image: p.image,
        },
      });
    }

    return Response.json({
      message: "Products seeded successfully",
      count: rProducts.length,
    });
  } catch (error) {
    console.error("Error seeding products:", error);
    return Response.json(
      { error: "Failed to seed products", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}