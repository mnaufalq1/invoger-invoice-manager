import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { message: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
      select: { planCode: true, status: true },
    });

    const planCode = subscription?.planCode || "FREE";
    const isPremium = planCode === "PREMIUM";

    return NextResponse.json({
      name: session.user.name,
      email: session.user.email,
      planCode,
      isPremium,
    });
  } catch (error) {
    console.error("GET /api/me error:", error);
    return NextResponse.json(
      { message: "Gagal memuat info pengguna." },
      { status: 500 }
    );
  }
}

