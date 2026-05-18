"use server"
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

type GoalPayload = {
  title: string;
  area: string;
  weight: number;
  uom: string;
  target_val: number;
  actual_val: number;
  status?: string;
  isShared?: boolean;
  userId?: string;
};

// 1. FETCH all goals from your PostgreSQL database
export async function getGoals(userId?: string, role?: string) {
  try {
    const where = role === "Admin" ? undefined : { userId };
    const goals = await prisma.goal.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      }
    });
    return goals;
  } catch (error) {
    console.error("Database Error:", error);
    return [];
  }
}

// 2. SAVE a goal to PostgreSQL
export async function saveGoalToDB(data: GoalPayload) {
  try {
    await prisma.goal.create({
      data: {
        title: data.title,
        area: data.area,
        weight: data.weight,
        uom: data.uom,
        target_val: data.target_val || 100,
        actual_val: data.actual_val || 0,
        status: data.status || 'Not Started',
        isShared: data.isShared || false,
        userId: data.userId || "demo-user-id"
      }
    });
    revalidatePath('/'); // This updates your UI instantly
  } catch (error) {
    console.error("Failed to save:", error);
  }
}

// 3. UPDATE an existing goal in PostgreSQL
export async function updateGoalAction(id: string, data: GoalPayload) {
  try {
    await prisma.goal.update({
      where: { id },
      data: {
        title: data.title,
        area: data.area,
        weight: data.weight,
        uom: data.uom,
        target_val: data.target_val || 100,
        actual_val: data.actual_val || 0,
        status: data.status || 'Not Started',
        isShared: data.isShared || false,
      }
    });
    revalidatePath('/');
  } catch (error) {
    console.error("Failed to update:", error);
  }
}

// 4. DELETE a goal from PostgreSQL
export async function deleteGoalAction(id: string) {
  try {
    await prisma.goal.delete({
      where: { id }
    });
    revalidatePath('/');
  } catch (error) {
    console.error("Failed to delete:", error);
  }
}