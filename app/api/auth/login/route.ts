import { NextResponse } from "next/server";
import { generateSessionToken } from "@/lib/auth";
import { EntityId } from "@/lib/types/accounting";

const AUTHORIZED_CREDENTIALS: Record<
  string,
  { password: string; entityId: EntityId; name: string }
> = {
  "kaur.sukhpreet14@hotmail.co.uk": {
    password: "WAHEguru1#!!",
    entityId: "legacy_wealth",
    name: "Sukhpreet Kaur",
  },
  "mercianwealthgs@gmail.com": {
    password: "Gurtej@2008#",
    entityId: "mercian_automation",
    name: "Commercial Practice Director",
  },
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    const match = AUTHORIZED_CREDENTIALS[email];
    if (!match || match.password !== password) {
      return NextResponse.json(
        {
          authenticated: false,
          error:
            "Access Denied: Invalid email or password. Only registered directors (Sukhpreet Kaur / Mercian Wealth) are authorized to access sovereign ledgers.",
        },
        { status: 401 }
      );
    }

    const token = generateSessionToken(email, match.entityId);
    const response = NextResponse.json({
      authenticated: true,
      user: {
        email,
        entityId: match.entityId,
        name: match.name,
      },
      token,
    });

    response.cookies.set("mw_session", token, {
      path: "/",
      maxAge: 604800,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      httpOnly: false,
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      { authenticated: false, error: "Invalid authentication payload." },
      { status: 400 }
    );
  }
}
