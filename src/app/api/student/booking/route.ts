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
    const { sessionId } = await request.json();

    if (!sessionId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const session = await tx.speakingClubSession.findUnique({
        where: { id: sessionId },
      });

      if (!session) {
        throw new Error("Speaking session not found");
      }

      let bookedIds: string[] = [];
      try {
        bookedIds = JSON.parse(session.bookedStudentIds);
      } catch (e) {
        bookedIds = [];
      }

      const isBooked = bookedIds.includes(studentId);
      let updatedIds: string[];
      let message = "";

      if (isBooked) {
        // Unbook
        updatedIds = bookedIds.filter((id) => id !== studentId);
        message = "Successfully cancelled booking.";
      } else {
        // Book
        if (bookedIds.length >= session.maxCapacity) {
          throw new Error("Speaking club session is fully booked.");
        }
        updatedIds = [...bookedIds, studentId];
        message = "Successfully booked speaking session!";
      }

      const updatedSession = await tx.speakingClubSession.update({
        where: { id: sessionId },
        data: {
          bookedStudentIds: JSON.stringify(updatedIds),
        },
      });

      return { session: updatedSession, message, isBooked: !isBooked };
    });

    return NextResponse.json({
      success: true,
      message: result.message,
      isBooked: result.isBooked,
      session: result.session,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
