import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  try {
    const payload = await getAuthUser();
    if (!payload || payload.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    // Fetch all users with profiles
    const users = await prisma.user.findMany({
      include: {
        studentProfile: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Fetch all leads
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
    });

    // Fetch curriculum timelines
    const curriculum = await prisma.courseWeek.findMany({
      orderBy: { weekNumber: "asc" },
    });

    // Count statistics
    const stats = {
      totalUsers: users.length,
      studentsCount: users.filter((u) => u.role === "STUDENT").length,
      teachersCount: users.filter((u) => u.role === "TEACHER").length,
      leadsCount: leads.length,
      promoClaimedCount: leads.filter((l) => l.claimedPromo).length,
    };

    return NextResponse.json({
      success: true,
      stats,
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        createdAt: u.createdAt,
        profile: u.studentProfile ? {
          currentLevel: u.studentProfile.currentLevel,
          enrollmentTier: u.studentProfile.enrollmentTier,
          coachId: u.studentProfile.coachId,
          streakCount: u.studentProfile.streakCount,
          targetExam: u.studentProfile.targetExam,
        } : null,
      })),
      leads,
      curriculum,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
