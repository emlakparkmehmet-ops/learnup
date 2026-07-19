import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  try {
    const payload = await getAuthUser();
    if (!payload || payload.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const studentId = payload.userId;

    // Fetch user and profile details
    const studentUser = await prisma.user.findUnique({
      where: { id: studentId },
      include: {
        studentProfile: true,
      },
    });

    if (!studentUser || !studentUser.studentProfile) {
      return NextResponse.json({ error: "Student profile not found" }, { status: 404 });
    }

    const profile = studentUser.studentProfile;

    // Fetch coach name
    let coachName = "Assigned Language Coach";
    if (profile.coachId) {
      const coachUser = await prisma.user.findUnique({
        where: { id: profile.coachId },
      });
      if (coachUser) coachName = coachUser.name;
    }

    // Fetch curriculum weeks based on student level (A1/A2 -> A1-A2, B1/B2/C1 -> B1-B2)
    const levelGroup = (profile.currentLevel === "A1" || profile.currentLevel === "A2") ? "A1-A2" : "B1-B2";
    const curriculum = await prisma.courseWeek.findMany({
      where: { level: levelGroup },
      orderBy: { weekNumber: "asc" },
    });

    // Fetch vocabulary bank words
    const vocabulary = await prisma.vocabularyBank.findMany({
      where: { level: levelGroup },
      orderBy: { weekNumber: "asc" },
    });

    // Fetch available mock exams
    const exams = await prisma.mockExam.findMany({
      where: { targetLevel: profile.currentLevel },
    });

    // Fetch student's exam results
    const examResults = await prisma.examResult.findMany({
      where: { studentId },
      include: { exam: true },
      orderBy: { evaluatedAt: "asc" },
    });

    // Fetch speaking club sessions
    const speakingSessions = await prisma.speakingClubSession.findMany({
      orderBy: { scheduleTimestamp: "asc" },
    });

    // Fetch coaching reports
    const coachingReports = await prisma.coachingReports.findMany({
      where: { studentId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      profile: {
        id: studentUser.id,
        name: studentUser.name,
        email: studentUser.email,
        phone: studentUser.phone,
        currentLevel: profile.currentLevel,
        enrollmentTier: profile.enrollmentTier,
        streakCount: profile.streakCount,
        targetExam: profile.targetExam,
        coachId: profile.coachId,
        coachName,
        levelGroup,
      },
      curriculum,
      vocabulary,
      exams,
      examResults,
      speakingSessions,
      coachingReports,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
