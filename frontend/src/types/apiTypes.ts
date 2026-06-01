import { IndoorLocation, OutdoorLocation } from "./FormTypes";

export type Route = {
	routeId: number;
	routeName: string;
	grade: number;
	area: string;
	areaLng: number;
	areaLat: number;
	trad: boolean;
	topRope: boolean;
	boulder: boolean;
	sport: boolean;
	description?: string;
	timestamp?: string;
};

export interface LocationDetails extends OutdoorLocation {
	county: string;
	state: string;
	country: string;
}
export interface LocationDetails extends OutdoorLocation {
	county: string;
	state: string;
	country: string;
}

export interface getRoutesApiProps {
	userId: string;
	jwt: string | undefined;
}
export interface RegisterApiProps {
	email: string;
	password: string;
	authType: string;
}
export interface RegisterApiProps {
	email: string;
	password: string;
	authType: string;
}
export interface LoginApiProps {
	email: string | undefined;
	password: string | undefined;
	authType: string;
}

export type ApiTypes =
	| string
	| boolean
	| LocationDetails[]
	| IndoorLocation[]
	| File
	| number
	| undefined
	| [];

export type ApiValues = Record<string, ApiTypes>;

export interface EnrollApiProps {
	firstName: string;
	lastName: string;
	birthdate: Date;
	gender: string;
	profileVisibility: string;
	profilePrivacy: string;
	postingPrivacy: string;
	yearsClimbed: number;
	climbingFrequency: number;
	climbingExperience: number;
	boulder: boolean;
	sport: boolean;
	occupation: boolean;
	locationsVisited: LocationDetails[];
	locationsInterested: LocationDetails[];
	climbingGyms: IndoorLocation[];
	profilePicture?: File;
	bio?: string;
	boulderGrading?: string;
	boulderMaxGrade?: string;
	indoorBoulder?: boolean;
	outdoorBoulder?: boolean;
	deepWaterSolo?: boolean;
	crashPadCount?: number;
	sportGrading?: string;
	sportMaxGrade?: string;
	indoorSport?: boolean;
	outdoorSport?: boolean;
	lead?: boolean;
	trad?: boolean;
	multiPitch?: boolean;
	bigWall?: boolean;
	freeSolo?: boolean;
	indoorRoutesetter?: boolean;
	outdoorRoutesetter?: boolean;
	coach?: boolean;
	professional?: boolean;
	competitor?: boolean;
	influencer?: boolean;
	influencerLink?: string;
	commentator?: boolean;
	medicalProfessional?: boolean;
	industry?: boolean;
	cragLife?: boolean;
}

export interface RetrieveProviderUserDataProps {
	email: string;
	profilePictureURL: string;
	firstName: string;
	authType: string;
}
