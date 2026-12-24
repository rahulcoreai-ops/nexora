import { NextResponse } from "next/server";
import {
  generateOpaqueToken,
  generatePkcePair,
} from "@/lib/auth/security";
import {
  getOAuthProviderStatus,
  type OAuthProvider,
} from "@/lib/auth/types";

const ALLOWED_PROVIDERS: readonly OAuthProvider[] = [
  "google",
  "github",
  "microsoft",
];

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider: rawProvider } = await context.params;
  if (!ALLOWED_PROVIDERS.includes(rawProvider as OAuthProvider)) {
    return NextResponse.json(
      { error: "Unsupported OAuth provider." },
      { status: 400 },
    );
  }

  const provider = rawProvider as OAuthProvider;
  const status = getOAuthProviderStatus(provider);
  if (!status.configured) {
    return NextResponse.json(
      {
        error: `${status.label} OAuth is not configured in this environment.`,
        code: "OAUTH_NOT_CONFIGURED",
        provider: status.provider,
        missingEnvVars: status.missingEnvVars,
      },
      { status: 503 },
    );
  }

  const url = new URL(request.url);
  const redirectUri = `${url.origin}/api/auth/oauth/${provider}/callback`;
  const state = generateOpaqueToken(24);
  const pkce = generatePkcePair();

  let authorizeUrl = "";
  if (provider === "google") {
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      code_challenge: pkce.challenge,
      code_challenge_method: "S256",
    });
    authorizeUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  } else if (provider === "github") {
    const params = new URLSearchParams({
      client_id: process.env.GITHUB_CLIENT_ID ?? "",
      redirect_uri: redirectUri,
      scope: "read:user user:email",
      state,
    });
    authorizeUrl = `https://github.com/login/oauth/authorize?${params.toString()}`;
  } else {
    const params = new URLSearchParams({
      client_id: process.env.MICROSOFT_CLIENT_ID ?? "",
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile User.Read",
      state,
      code_challenge: pkce.challenge,
      code_challenge_method: "S256",
    });
    authorizeUrl = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params.toString()}`;
  }

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set(`nexora_oauth_${provider}`, JSON.stringify({ state, verifier: pkce.verifier }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return response;
}
