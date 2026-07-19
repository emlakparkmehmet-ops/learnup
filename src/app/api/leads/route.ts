import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET: Fetch promo count
export async function GET() {
  try {
    const claimedCount = await prisma.lead.count({
      where: { claimedPromo: true },
    });
    const spotsLeft = Math.max(0, 3 - claimedCount);
    return NextResponse.json({ claimedCount, spotsLeft });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Register a new lead
export async function POST(request: Request) {
  try {
    const { name, email, phone, message, claimPromo } = await request.json();

    if (!name || !email || !phone) {
      return NextResponse.json({ error: "Name, email, and phone are required." }, { status: 400 });
    }

    // Atomic transaction logic to determine promo slot allocation
    const result = await prisma.$transaction(async (tx) => {
      let getsPromo = false;
      if (claimPromo) {
        const promoCount = await tx.lead.count({
          where: { claimedPromo: true },
        });
        if (promoCount < 3) {
          getsPromo = true;
        }
      }

      const lead = await tx.lead.create({
        data: {
          name,
          email,
          phone,
          message,
          claimedPromo: getsPromo,
        },
      });

      return { lead, getsPromo };
    });

    return NextResponse.json({
      success: true,
      lead: result.lead,
      promoClaimed: result.getsPromo,
      message: result.getsPromo
        ? "Congratulations! You have secured a 50% discount spot. Our coaches will contact you shortly."
        : "Lead registered successfully. We will call you soon!",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
