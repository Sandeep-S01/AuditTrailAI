import { db } from "./db";
import { auth, currentUser } from "@clerk/nextjs/server";
import { assertServerEnv } from "@/lib/env";

export interface AuthSession {
  userId: string;
  userEmail: string;
  userName: string;
  companyId: string;
  companyName: string;
  isSandbox: boolean;
}

export async function getAuthSession(): Promise<AuthSession> {
  try {
    assertServerEnv(process.env);
    const authState = await auth();
    const user = await currentUser();

    if (!authState || !authState.userId) {
      throw new Error("Unauthorized");
    }

    // Determine the Clerk identifier (prefer organization ID, fallback to user ID)
    const clerkId = authState.orgId || authState.userId;
    
    // Determine company name (prefer organization name, fallback to user company)
    const companyName = authState.orgId
      ? (authState.orgSlug || "My Organization")
      : `${user?.firstName || "My"} Company`;

    // Ensure company exists in database
    let company = await db.company.findUnique({
      where: { clerkId },
    });

    if (!company) {
      try {
        company = await db.company.create({
          data: {
            name: companyName,
            clerkId,
          },
        });
      } catch (e) {
        company = await db.company.findUnique({
          where: { clerkId },
        });
        if (!company) {
          throw e;
        }
      }
    }

    return {
      userId: authState.userId,
      userEmail: user?.emailAddresses[0]?.emailAddress || "user@example.com",
      userName: `${user?.firstName || "User"} ${user?.lastName || ""}`.trim(),
      companyId: company.id,
      companyName: company.name,
      isSandbox: false,
    };
  } catch (error) {
    console.error("Clerk auth failed, make sure environment keys are set:", error);
    throw new Error("Authentication failed");
  }
}
