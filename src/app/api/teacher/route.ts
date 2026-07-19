import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  try {
    const payload = await getAuthUser();
    if (!payload || payload.role !== "TEACHER") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const coachId = payload.userId;

    // Fetch all students assigned to this teacher
    const students = await prisma.user.findMany({
      where: {
        studentProfile: {
          coachId: coachId,
        },
      },
      include: {
        studentProfile: true,
        studentReports: {
          orderBy: { createdAt: "desc" },
        },
        // We'll also fetch their exam results in sub-queries
      },
    });

    // Resolve detailed student profiles with exam results
    const roster = await Promise.all(
      students.map(async (student) => {
        const results = await prisma.examResult.findMany({
          where: { studentId: student.id },
          include: { exam: true },
          orderBy: { evaluatedAt: "desc" },
        });

        const totalExams = results.length;
        const avgScore = totalExams > 0 
          ? Math.round(results.reduce((acc, r) => acc + r.overallScore, 0) / totalExams)
          : 0;

        return {
          id: student.id,
          name: student.name,
          email: student.email,
          phone: student.phone,
          currentLevel: student.studentProfile?.currentLevel || "A1",
          enrollmentTier: student.studentProfile?.enrollmentTier || "Group",
          streakCount: student.studentProfile?.streakCount || 0,
          targetExam: student.studentProfile?.targetExam || "General",
          avgScore,
          totalExams,
          examResults: results,
          reports: student.studentReports,
        };
      })
    );

    // Fetch list of mock exams to allow manually inputting grade notes
    const mockExams = await prisma.mockExam.findMany({
      orderBy: { title: "asc" },
    });

    return NextResponse.json({
      success: true,
      coach: {
        id: payload.userId,
        name: payload.name,
        email: payload.email,
      },
      roster,
      mockExams,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
