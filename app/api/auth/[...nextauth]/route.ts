import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const demoUsers = [
  { id: "1", name: "Kaira Sharma", email: "admin@atomberg.com", password: "atom2025", role: "Admin" },
  { id: "2", name: "Vikram Shah", email: "manager@atomberg.com", password: "manager2025", role: "Manager" },
  { id: "3", name: "Aisha Khan", email: "employee@atomberg.com", password: "employee2025", role: "Employee" },
  { id: "4", name: "Rajesh Patel", email: "dev@atomberg.com", password: "dev2025", role: "Employee" },
  { id: "5", name: "Priya Singh", email: "sales@atomberg.com", password: "sales2025", role: "Employee" },
];

const handler = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV !== 'production',
  providers: [
    CredentialsProvider({
      name: "Atomberg Identity",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const email = credentials.email.toLowerCase();
        const found = demoUsers.find((u) => u.email.toLowerCase() === email && u.password === credentials.password);
        if (!found) return null;
        // Do not return the password
        const { password, ...safe } = found;
        return safe as any;
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        const role = token.role as unknown as "Admin" | "Manager" | "Employee";
        session.user.role = role;
      }
      return session;
    }
  },
  pages: { signIn: '/login', error: '/login' }
});

export { handler as GET, handler as POST };