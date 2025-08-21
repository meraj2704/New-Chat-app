import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "chatAppByMeraj"; // keep it in env

export interface UserPayload {
  id: string;
  email: string;
}

// Verify token and return user payload
export async function verifyToken(token: string): Promise<UserPayload | null> {
  try {
    const decoded = jwt.verify(token, SECRET);
    return decoded as UserPayload;
  } catch (err) {
    console.error("Invalid token:", err);
    return null;
  }
}
