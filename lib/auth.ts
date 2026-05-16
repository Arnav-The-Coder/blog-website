import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "";
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH ?? "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/admin/login" },
  providers: [
    CredentialsProvider({
      name: "Admin",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;
        if (!ADMIN_EMAIL || (!ADMIN_PASSWORD && !ADMIN_PASSWORD_HASH))
          return null;

        const emailOk =
          credentials.email.toLowerCase().trim() ===
          ADMIN_EMAIL.toLowerCase().trim();
        const passOk = ADMIN_PASSWORD
          ? credentials.password === ADMIN_PASSWORD
          : bcrypt.compareSync(credentials.password, ADMIN_PASSWORD_HASH);

        if (!emailOk || !passOk) return null;
        return {
          id: "admin",
          email: ADMIN_EMAIL,
          name: "Admin",
          role: "admin",
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = (user as { role?: string }).role ?? "admin";
      return token;
    },
    async session({ session, token }) {
      if (session.user)
        (session.user as { role?: string }).role = token.role as string;
      return session;
    },
  },
};
