import { NextResponse } from "next/server";
import { getProviderStatuses } from "@/lib/ai/provider-registry";
import { getServerSession } from "@/lib/auth/session-cookie";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const providers = getProviderStatuses();
  const hasLiveLlm = providers.some(
    (p) => p.configured && p.capabilities.includes("chat"),
  );
  const hasLiveImage = providers.some(
    (p) => p.configured && p.capabilities.includes("image"),
  );
  const hasLiveSearch = providers.some(
    (p) => p.configured && p.capabilities.includes("web-search"),
  );

  return NextResponse.json({
    hasLiveLlm,
    hasLiveImage,
    hasLiveSearch,
    providers,
  });
}
