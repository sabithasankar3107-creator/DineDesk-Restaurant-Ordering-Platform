import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

export function getAuth(request) {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ")
    ? header.slice(7)
    : request.cookies.get("dinedesk_token")?.value;

  if (!token) return null;
  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}

export function requireAuth(request, roles = []) {
  const auth = getAuth(request);
  if (!auth) {
    return { error: "Authentication required", status: 401 };
  }
  if (roles.length && !roles.includes(auth.role)) {
    return { error: "Insufficient permissions", status: 403 };
  }
  return { auth };
}
