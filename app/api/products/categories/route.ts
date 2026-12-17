import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { CATEGORIES } from "@/lib/validations";

export async function GET() {
  try {
    await requireAuth();
    const rows = await prisma.product.findMany({
      distinct: ["category"],
      select: { category: true },
    });
    const custom = rows
      .map((r) => r.category)
      .filter((c) => c && !CATEGORIES.includes(c))
      .sort((a, b) => a.localeCompare(b));
    // Keep "Other" last
    const base = CATEGORIES.filter((c) => c !== "Other");
    return NextResponse.json({ categories: [...base, ...custom, "Other"] });
  } catch {
    return NextResponse.json({ categories: CATEGORIES });
  }
}
