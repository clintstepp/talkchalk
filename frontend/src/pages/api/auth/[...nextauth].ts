import NextAuth from "next-auth";
import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { login, retrieveProviderUserData } from "../../../api/authService";
import {
	ExtendedSession,
	ExtendedUser,
	ExtendedToken,
} from "src/types/ExtendedNextAuth";
import { encodeJWTObject } from "@/utils/encodeJWTObject";

export default NextAuth({
	providers: [
		CredentialsProvider({
			name: "Credentials",
			credentials: {
				email: {
					label: "Email",
					type: "email",
				},
				password: { label: "Password", type: "password" },
			},
			async authorize(credentials, req) {
				try {
					const response = await login({
						email: credentials?.email,
						password: credentials?.password,
						authType: "password",
					});
					if (response) {
						return {
							...response,
						};
					} else {
						return null;
					}
				} catch (err) {
					return null;
				}
			},
		}),
		GithubProvider({
			clientId: process.env.GITHUB_ID || "",
			clientSecret: process.env.GITHUB_SECRET || "",
		}),
		GoogleProvider({
			clientId: process.env.GOOGLE_ID || "",
			clientSecret: process.env.GOOGLE_SECRET || "",
		}),
	],
	secret: process.env.NEXTAUTH_SECRET,
	pages: {
		signIn: "/signin",
	},
	callbacks: {
		async signIn({ user, account, profile, email, credentials }) {
			const extendedUser: ExtendedUser = user as ExtendedUser;
			if (["github", "google"].includes(account?.provider || "")) {
				const newUser: ExtendedUser = await retrieveProviderUserData({
					email: user.email || "",
					profilePictureURL: user.image || "",
					firstName: user.name || "",
					authType: account?.provider || "",
				});

				// Add the new user data to the user object
				extendedUser.userId = newUser.userId;
				extendedUser.enrolled = newUser.enrolled;
				extendedUser.firstName = newUser.firstName;
				extendedUser.profilePictureURL = newUser.profilePictureURL;
				extendedUser.boulderGradePreference = newUser.boulderGradePreference;
				extendedUser.sportGradePreference = newUser.sportGradePreference;
				user = extendedUser;
			}
			return true;
		},
		async session({ session, token }) {
			const customToken: ExtendedToken = token as ExtendedToken;
			const newUser: ExtendedUser = {
				...(session.user as ExtendedUser),
				userId: customToken?.userId || -1,
				enrolled: customToken?.enrolled || false,
				firstName: customToken?.firstName || "",
				profilePictureURL: customToken?.profilePictureURL || "",
				boulderGradePreference: customToken?.boulderGradePreference || "",
				sportGradePreference: customToken?.sportGradePreference || "",
			};
			const newSession: ExtendedSession = {
				...session,
				user: newUser,
				jwt: encodeJWTObject(customToken),
			};
			return newSession;
		},
		async jwt({ token, user, trigger, session }) {
			const customToken: ExtendedToken = token as ExtendedToken;
			if (user) {
				const customUser: ExtendedUser = user as ExtendedUser;
				customToken.userId = customUser.userId;
				customToken.enrolled = customUser.enrolled;
				customToken.profilePictureURL = customUser.profilePictureURL || "";
				customToken.firstName = customUser.firstName;
				customToken.profilePictureURL = customUser.profilePictureURL;

				if (customUser.enrolled) {
					customToken.boulderGradePreference =
						customUser.boulderGradePreference;
					customToken.sportGradePreference = customUser.sportGradePreference;
				}
			}
			// Handle the update trigger
			if (trigger === "update" && session?.enrolled) {
				customToken.firstName = session.firstName;
				customToken.profilePictureURL = session.profilePictureURL;
				customToken.enrolled = session.enrolled;
				customToken.boulderGradePreference = session.boulderGradePreference;
				customToken.sportGradePreference = session.sportGradePreference;
			}

			return customToken;
		},
	},
});
