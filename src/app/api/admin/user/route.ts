import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import * as bcrypt from "bcryptjs";

// POST: Create a user
export async function POST(request: Request) {
  try {
    const payload = await getAuthUser();
    if (!payload || payload.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { name, email, password, role, phone, currentLevel, enrollmentTier, coachId, targetExam } = await request.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: "Name, email, password, and role are required." }, { status: 400 });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const user = await prisma.$transaction(async (tx) => {
      const existing = await tx.user.findUnique({ where: { email } });
      if (existing) {
        throw new Error("Email already registered.");
      }

      const newUser = await tx.user.create({
        data: {
          name,
          email,
          passwordHash: hashedPassword,
          role,
          phone,
        },
      });

      if (role === "STUDENT") {
        await tx.studentProfile.create({
          data: {
            userId: newUser.id,
            currentLevel: currentLevel || "A1",
            enrollmentTier: enrollmentTier || "Group",
            coachId: coachId || null,
            targetExam: targetExam || "General",
          },
        });
      }

      return newUser;
    });

    return NextResponse.json({ success: true, message: "User created successfully!", user });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

// PUT: Update role or assign coach
export async function PUT(request: Request) {
  try {
    const payload = await getAuthUser();
    if (!payload || payload.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { userId, name, phone, role, currentLevel, enrollmentTier, coachId, targetExam } = await request.json();

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: { name, phone, role },
      });

      if (role === "STUDENT") {
        // Find or create profile
        await tx.studentProfile.upsert({
          where: { userId },
          create: {
            userId,
            currentLevel: currentLevel || "A1",
            enrollmentTier: enrollmentTier || "Group",
            coachId: coachId || null,
            targetExam: targetExam || "General",
          },
          update: {
            currentLevel,
            enrollmentTier,
            coachId,
            targetExam,
          },
        });
      } else {
        // Delete student profile if role changed to teacher/admin
        const profile = await tx.studentProfile.findUnique({ where: { userId } });
        if (profile) {
          await tx.studentProfile.delete({ where: { userId } });
        }
      }

      return user;
    });

    return NextResponse.json({ success: true, message: "User updated successfully!", user: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

// DELETE: Delete a user
export async function DELETE(request: Request) {
  try {
    const payload = await getAuthUser();
    if (!payload || payload.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    if (userId === payload.userId) {
      return NextResponse.json({ error: "Cannot delete yourself." }, { status: 400 });
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    return NextResponse.json({ success: true, message: "User deleted successfully." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
