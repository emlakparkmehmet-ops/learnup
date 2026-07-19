import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const payload = await getAuthUser();
    if (!payload || payload.role !== "TEACHER") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const coachId = payload.userId;
    const { studentId, monthIndex, behavioralFeedback, targetMilestones } = await request.json();

    if (!studentId || !monthIndex || !behavioralFeedback || !targetMilestones) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const report = await prisma.coachingReports.create({
      data: {
        studentId,
        coachId,
        monthIndex: parseInt(monthIndex),
        behavioralFeedback,
        targetMilestones: JSON.stringify(targetMilestones),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Coaching report published successfully!",
      report,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
