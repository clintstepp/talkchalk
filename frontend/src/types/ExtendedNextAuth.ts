import { Session } from "next-auth";
import { AdapterUser } from "next-auth/adapters";
import { JWT } from "next-auth/jwt";

export interface ExtendedSession extends Session {
	user: ExtendedUser;
	jwt: string;
}

export interface ExtendedUser extends AdapterUser {
	enrolled: boolean;
	userId: number;
	firstName?: string;
	profilePictureURL?: string;
	boulderGradePreference: string;
	sportGradePreference: string;
}

export interface ExtendedToken extends JWT {
	userId: number;
	enrolled: boolean;
	firstName: string | undefined;
	profilePictureURL: string | undefined;
	boulderGradePreference: string | undefined;
	sportGradePreference: string | undefined;
}
