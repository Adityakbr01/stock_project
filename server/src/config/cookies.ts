import _config from ".";



const isProduction = process.env.NODE_ENV === "production";

export const accessTokenCookieOptions = {
    httpOnly: true,
    secure: true,             // must be true for SameSite=None
    sameSite: "none" as const, // allow cross-site cookies
    maxAge: _config.ENV.ACCESS_TOKEN_EXPIRY * 1000,
    path: "/",
};

export const refreshTokenCookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "none" as const,
    maxAge: _config.ENV.REFRESH_TOKEN_EXPIRY * 1000,
    path: "/",
};
