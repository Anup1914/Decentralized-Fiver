import NextAuth from "next-auth";
import { authConfig } from "@/app/lib/auth";

// signup /signin with google
const handler = NextAuth(authConfig);

export { handler as GET, handler as POST };
