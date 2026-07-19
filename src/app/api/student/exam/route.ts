import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const payload = await getAuthUser();
    if (!payload || payload.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const studentId = payload.userId;
    const { examId, answers } = await request.json(); // answers is { q1: "option", q2: "option" }

    if (!examId || !answers) {
      return NextResponse.json({ error: "Exam ID and answers are required" }, { status: 400 });
    }

    const exam = await prisma.mockExam.findUnique({
      where: { id: examId },
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    const questions = JSON.parse(exam.jsonStructure); // Array of { id, type, question, options, answer }

    let grammarTotal = 0, grammarCorrect = 0;
    let vocabTotal = 0, vocabCorrect = 0;
    let readingTotal = 0, readingCorrect = 0;
    let overallCorrect = 0;

    for (const q of questions) {
      const selected = answers[q.id];
      const isCorrect = selected === q.answer;

      if (q.type === "grammar") {
        grammarTotal++;
        if (isCorrect) grammarCorrect++;
      } else if (q.type === "vocabulary") {
        vocabTotal++;
        if (isCorrect) vocabCorrect++;
      } else if (q.type === "reading") {
        readingTotal++;
        if (isCorrect) readingCorrect++;
      }

      if (isCorrect) overallCorrect++;
    }

    const grammarScore = grammarTotal > 0 ? Math.round((grammarCorrect / grammarTotal) * 100) : 100;
    const vocabularyScore = vocabTotal > 0 ? Math.round((vocabCorrect / vocabTotal) * 100) : 100;
    const readingScore = readingTotal > 0 ? Math.round((readingCorrect / readingTotal) * 100) : 100;
    const overallScore = Math.round((overallCorrect / questions.length) * 100);

    const result = await prisma.$transaction(async (tx) => {
      // Save exam result
      const examResult = await tx.examResult.create({
        data: {
          studentId,
          examId,
          grammarScore,
          readingScore,
          vocabularyScore,
          overallScore,
        },
        include: { exam: true },
      });

      // Increment student active streak as a reward
      await tx.studentProfile.update({
        where: { userId: studentId },
        data: {
          streakCount: { increment: 1 },
        },
      });

      return examResult;
    });

    return NextResponse.json({
      success: true,
      result,
      scores: {
        grammarScore,
        vocabularyScore,
        readingScore,
        overallScore,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 550 });
  }
}
