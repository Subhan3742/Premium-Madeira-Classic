import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const q = new URL(request.url).searchParams.get("q")?.trim();
    if (!q) return NextResponse.json({ suggestions: [] });

    const products = await prisma.product.findMany({
      where: { serialNumber: { contains: q, mode: "insensitive" } },
      select: { id: true, serialNumber: true, productName: true },
      orderBy: { serialNumber: "asc" },
      take: 8,
    });

    // Serials that start with the query first
    const lower = q.toLowerCase();
    products.sort(
      (a, b) =>
        Number(!a.serialNumber.toLowerCase().startsWith(lower)) -
        Number(!b.serialNumber.toLowerCase().startsWith(lower))
    );

    return NextResponse.json({ suggestions: products });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}
