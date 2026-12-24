import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";


export interface ServerSession {
    user?: {
        id?: string;
        role?: string;
    };
    session?: {
        id: string;
        userId: string;
        expiresAt: string;
    };
}


export async function getServerSession(): Promise<ServerSession | null> {
    try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;

        if (!API_URL) {
            throw new Error("NEXT_PUBLIC_API_URL is not configured.");
        }

        const cookieStore = await cookies();

        const cookieHeader = cookieStore
            .getAll()
            .map(({ name, value }) => `${name}=${value}`)
            .join("; ");

        if (!cookieHeader) {
            return null;
        }

        const response = await fetch(
            `${API_URL.replace(/\/$/, "")}/api/auth/get-session`,
            {
                method: "GET",
                headers: {
                    Cookie: cookieHeader,
                },
                cache: "no-store",
            },
        );

        if (!response.ok) {
            return null;
        }

        return await response.json() as ServerSession | null;
    } catch (error) {
        console.error("Server session error:", error);
        return null;
    }
}

export async function requireRole(role: string): Promise<void> {
    const session = await getServerSession();

    if (!session?.user) {
        redirect("/login");
    }

    if (session.user.role !== role) {
        notFound();
    }
}