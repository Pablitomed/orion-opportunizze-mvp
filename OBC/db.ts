import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, briefings, analyses, upsells, InsertBriefing, InsertAnalysis, InsertUpsell } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "stripeCustomerId"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Briefing helpers
export async function createBriefing(data: InsertBriefing) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(briefings).values(data);
  return result[0].insertId;
}

export async function getBriefingById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(briefings).where(eq(briefings.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserBriefings(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(briefings).where(eq(briefings.userId, userId)).orderBy(desc(briefings.createdAt));
}

export async function updateBriefingStatus(id: number, status: "pending" | "processing" | "completed" | "failed", nexusScore?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updateData: any = { status };
  if (nexusScore !== undefined) {
    updateData.nexusScore = nexusScore;
  }
  
  await db.update(briefings).set(updateData).where(eq(briefings.id, id));
}

// Analysis helpers
export async function createAnalysis(data: InsertAnalysis) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(analyses).values(data);
}

export async function getBriefingAnalyses(briefingId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(analyses).where(eq(analyses.briefingId, briefingId));
}

export async function updateAnalysisToFull(briefingId: number, expertCode: string, content: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(analyses)
    .set({ content, isFull: true })
    .where(and(eq(analyses.briefingId, briefingId), eq(analyses.expertCode, expertCode as any)));
}

// Upsell helpers
export async function createUpsell(data: InsertUpsell) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(upsells).values(data);
  return result[0].insertId;
}

export async function getUpsellsByBriefing(briefingId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(upsells).where(eq(upsells.briefingId, briefingId));
}

export async function updateUpsellStatus(id: number, status: "pending" | "completed" | "failed") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(upsells).set({ status }).where(eq(upsells.id, id));
}
