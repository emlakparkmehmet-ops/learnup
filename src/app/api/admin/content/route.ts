import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const payload = await getAuthUser();
    if (!payload || payload.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { weekId, topicsCovered, digitalAssetsUrls } = await request.json();

    if (!weekId) {
      return NextResponse.json({ error: "Week ID is required." }, { status: 400 });
    }

    const updated = await prisma.courseWeek.update({
      where: { id: weekId },
      data: {
        topicsCovered,
        digitalAssetsUrls: typeof digitalAssetsUrls === "string" ? digitalAssetsUrls : JSON.stringify(digitalAssetsUrls),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Curriculum timeline updated successfully!",
      week: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
