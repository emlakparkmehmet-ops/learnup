import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const payload = await getAuthUser();
    if (!payload || payload.role !== "TEACHER") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { studentId, examId, grammarScore, readingScore, vocabularyScore } = await request.json();

    if (!studentId || !examId) {
      return NextResponse.json({ error: "Student ID and Exam ID are required." }, { status: 400 });
    }

    const gScore = parseInt(grammarScore) || 0;
    const rScore = parseInt(readingScore) || 0;
    const vScore = parseInt(vocabularyScore) || 0;
    const oScore = Math.round((gScore + rScore + vScore) / 3);

    const result = await prisma.examResult.create({
      data: {
        studentId,
        examId,
        grammarScore: gScore,
        readingScore: rScore,
        vocabularyScore: vScore,
        overallScore: oScore,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Grades recorded successfully!",
      result,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
