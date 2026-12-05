import { randomBytes, createHash, randomInt } from "crypto";

export const newId = () => randomBytes(12).toString("hex").slice(0, 24);
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const code = (n: number) => Array.from({ length: n }, () => ALPHA[randomInt(ALPHA.length)]).join("");
export const requestRef = () => `ERI-${code(5)}`;
export const referralCode = () => code(8);
export const otp6 = () => String(randomInt(0, 1_000_000)).padStart(6, "0");
export const hash = (s: string) =>
  createHash("sha256").update(`${s}:${process.env.NEXTAUTH_SECRET ?? "dev"}`).digest("hex");
