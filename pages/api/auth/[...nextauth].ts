import NextAuth from "next-auth";
import { authOptions } from "../../../lib/authOptions";

// Google sign-in for the admin panel (see lib/authOptions.ts)
export default NextAuth(authOptions);
