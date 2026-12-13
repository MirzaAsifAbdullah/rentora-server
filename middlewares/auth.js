import { createRemoteJWKSet, jwtVerify } from "jose";

const CLIENT_URL = (
  process.env.CLIENT_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const AUTH_JWKS_URL = `${CLIENT_URL}/api/auth/jwks`;

// Printed once at boot so a wrong CLIENT_URL is visible before any request fails.
console.log(`[auth] JWKS endpoint: ${AUTH_JWKS_URL}`);

let jwks = null;

function getJwks() {
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(AUTH_JWKS_URL));
  }

  return jwks;
}

/* Verifies the Bearer token against the JWKS endpoint of the Next.js app and attaches the payload to req.user. */
export async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Unauthorized!" });
  }

  const token = authHeader.slice(7).trim();

  try {
    const { payload } = await jwtVerify(token, getJwks());

    if (!payload.email) {
      return res.status(401).json({ success: false, message: "Unauthorized!" });
    }

    req.user = payload;
    return next();
  } catch (error) {
    // Only the error name/code and the JWKS endpoint are logged — never the token.
    const code = error?.code ? ` code=${error.code}` : "";
    console.error(`[auth] token verification failed (jwks=${AUTH_JWKS_URL}) ${error?.name}${code}`);
    return res.status(401).json({ success: false, message: "Unauthorized!" });
  }
}

export default verifyToken;
