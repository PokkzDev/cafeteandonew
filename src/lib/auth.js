import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        rememberMe: { label: "Remember Me", type: "checkbox" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email y contraseña son requeridos");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
          include: {
            role: {
              include: {
                permissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        });

        if (!user) {
          throw new Error("Credenciales inválidas");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordValid) {
          throw new Error("Credenciales inválidas");
        }

        // Retornar información del usuario sin el password
        return {
          id: user.id,
          email: user.email,
          roleId: user.roleId,
          rememberMe: credentials.rememberMe === 'true' || credentials.rememberMe === true,
          role: {
            id: user.role.id,
            name: user.role.name,
            permissions: user.role.permissions.map((rp) => rp.permission.name),
          },
        };
      },
    }),
  ],
  pages: {
    signIn: "/login",
    signOut: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 días por defecto (para "Remember Me")
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Cuando el usuario inicia sesión
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.roleId = user.roleId;
        token.role = user.role;
        // Si rememberMe está activado, extender la expiración
        if (user.rememberMe) {
          token.exp = Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60); // 30 días
        } else {
          token.exp = Math.floor(Date.now() / 1000) + (24 * 60 * 60); // 1 día
        }
      }

      // Si se actualiza la sesión desde el cliente
      if (trigger === "update" && session) {
        token = { ...token, ...session };
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.roleId = token.roleId;
        session.user.role = token.role;
      }
      return session;
    },
  },
  events: {
    async signIn({ user, account, profile }) {
      // Log de inicio de sesión exitoso (opcional)
      console.log(`Usuario ${user.email} inició sesión`);
    },
    async signOut({ session, token }) {
      // Log de cierre de sesión (opcional)
      if (session?.user?.email) {
        console.log(`Usuario ${session.user.email} cerró sesión`);
      }
    },
  },
  debug: process.env.NODE_ENV === "development",
};

// Export auth function for NextAuth v5
export const { handlers, auth, signIn, signOut } = NextAuth(authOptions);

