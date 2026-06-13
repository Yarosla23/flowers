import { NextResponse } from "next/server";

function resolveNextPath(nextParam: string | null) {
  if (!nextParam || !nextParam.startsWith("/")) {
    return "/dashboard";
  }

  if (nextParam.startsWith("//") || nextParam.startsWith("/\\")) {
    return "/dashboard";
  }

  return nextParam;
}

// Auth.js handles its own callbacks via /api/auth/callback/[provider].
// This route handles legacy redirects (e.g., from old magic-link emails).
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const nextPath = resolveNextPath(searchParams.get("next"));

  return NextResponse.redirect(`${origin}${nextPath}`);
}
