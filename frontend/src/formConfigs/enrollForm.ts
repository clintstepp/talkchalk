import { FormSection } from "src/types/FormTypes";
import { z } from "zod";

export const enrollSections: FormSection[] = [
	{
		sectionName: "Profile",
		fields: [
			{
				name: "firstName",
				label: "First Name*",
				placeholder: "First Name",
				helpText: "This field is required for your basic profile information",
				default: "",
				validation: z
					.string()
					.refine((value) => value.length > 0, "First Name is required"),
				fieldType: "text",
			},
			{
				name: "lastName",
				label: "Last Name*",
				placeholder: "Last Name",
				helpText: "This field is required for your basic profile information",
				default: "",
				validation: z
					.string()
					.refine((value) => value.length > 0, "Last Name is required"),
				fieldType: "text",
			},
			{
				name: "birthdate",
				label: "Birth Date*",
				helpText:
					"This field is required for your basic profile information. Must be older than 18, younger than 100",
				default: "",
				validation: z
					.date({
						required_error: "Please select a date",
						invalid_type_error: "Please enter a valid date",
					})
					.min(new Date("1900-01-01"), {
						message: "This birthdate is too old",
					})
					.max(
						new Date(
							new Date().getFullYear() - 18,
							new Date().getMonth(),
							new Date().getDate()
						),
						{
							message: "You must be 18 years or older to use this website",
						}
					),
				fieldType: "date",
				preprocessInput: "date",
			},
			{
				name: "gender",
				label: "Gender*",
				default: "",
				validation: z
					.string()
					.refine((value) => value.trim().length > 0, "Gender is required"),
				fieldType: "select",
				optionsConfig: {
					optionsType: "manual",
					options: [
						{ name: "Male", value: "male" },
						{ name: "Female", value: "female" },
						{ name: "Non-binary", value: "non-binary" },
						{ name: "Other", value: "other" },
						{
							name: "Prefer not to say",
							value: "Prefer not to say",
						},
					],
				},
			},
			{
				name: "profilePicture",
				label: "Profile Picture*",
				default: "",
				validation: z.string().optional(),
				fieldType: "file",
				preprocessInput: "file",
			},
			{
				name: "bio",
				label: "You can optionally add a profile bio here",
				placeholder: "Enter your bio here",
				default: "",
				validation: z.string().optional(),
				fieldType: "textarea",
			},
			{
				name: "profileVisibility",
				label: "Profile Visibility*",
				default: "",
				helpText:
					"This determines the visibility of your profile.\n\
 - Anyone can friend me: Users that come across your profile are allowed to friend you without confirmation.\n\
 - Only allow friends I confirm: Users can request to friend you and require confirmation before seeing your profile.\n\
 - Do not allow friend requests: Users are not able to request to be friends.",
				validation: z
					.string()
					.refine(
						(value) => value.trim().length > 0,
						"Profile Visibility is required"
					),
				fieldType: "select",
				optionsConfig: {
					optionsType: "manual",
					options: [
						{ name: "Anyone can friend me", value: "open" },
						{ name: "Only allow friends I confirm", value: "confirm" },
						{ name: "Do not allow friend requests", value: "restricted" },
						{ name: "Off the Grid", value: "disabled" },
					],
				},
			},
			{
				name: "profilePrivacy",
				label: "Profile Privacy*",
				default: "",
				helpText:
					"This determines the privacy of your profile information for friends.\n\
 - Public: All of the profile information provided above are visible (name, age, gender)\n\
 - Private: Only your name is visible to friends.\n\
(Note: Non-friends default to Private. This setting also does not affect your climbing information displayed.)",
				validation: z
					.string()
					.refine(
						(value) => value.trim().length > 0,
						"Profile Privacy is required"
					),
				fieldType: "select",
				optionsConfig: {
					optionsType: "manual",
					options: [
						{ name: "Public", value: "public" },
						{ name: "Private", value: "private" },
					],
				},
			},
			{
				name: "postingPrivacy",
				label: "Posting Privacy*",
				helpText:
					"This determines the visibility of your posts (i.e. the climbs you post).\n\
 - Public: Users can see your posts when they browse a location, or by looking at your profile.\n\
 - Friends Only: Only friends can see your posts, and your posts are not visible when users browse posts by location.\n\
 - Off the Grid: Only you can see your posts; your profile serves as a private journal/log of your climbs.",
				default: "",
				validation: z
					.string()
					.refine(
						(value) => value.trim().length > 0,
						"Posting Privacy is required"
					),
				fieldType: "select",
				optionsConfig: {
					optionsType: "manual",
					options: [
						{ name: "Public", value: "public" },
						{ name: "Friends Only", value: "friends" },
						{ name: "Off the Grid (Private)", value: "private" },
					],
				},
			},
		],
	},
	{
		sectionName: "General Climbing",
		fields: [
			{
				name: "yearsClimbed",
				label: "How many years have you climbed?*",
				placeholder: "Please enter a whole number",
				default: "",
				validation: z
					.string()
					.refine((str) => str.trim() !== "", {
						message: "Please enter a positive whole number",
					})
					.transform((str) => parseFloat(str))
					.refine((n) => Number.isInteger(n) || n < 0, {
						message: "Input must be a positive whole number",
					}),

				fieldType: "text",
			},
			{
				name: "climbingFrequency",
				label: "How often do you climb?*",
				default: "",
				validation: z
					.string()
					.refine(
						(value) => value.trim().length > 0,
						"Climbing Frequency is required"
					),
				fieldType: "select",
				optionsConfig: {
					optionsType: "manual",
					options: [
						{ name: "Infrequently", value: "infrequently" },
						{ name: "1-2 times a week", value: "1-2" },
						{ name: "2-3 times a week", value: "2-3" },
						{ name: "4-5 times a week", value: "4-5" },
						{ name: "5+ times a week", value: "5+" },
					],
				},
			},
			{
				name: "climbingExperience",
				label: "How experienced of a climber are you?*",
				default: "",
				validation: z
					.string()
					.refine(
						(value) => value.trim().length > 0,
						"Experience level is required"
					),
				fieldType: "select",
				optionsConfig: {
					optionsType: "manual",
					options: [
						{ name: "Beginner", value: "beginner" },
						{ name: "Intermediate", value: "intermediate" },
						{ name: "Advanced", value: "advanced" },
						{ name: "Professional", value: "professional" },
					],
				},
			},
		],
	},
	{
		sectionName: "Bouldering",
		fields: [
			{
				name: "boulder",
				label: "Are you a boulderer?",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
			},
			{
				name: "boulderGrading",
				label:
					"Please select the grading style you prefer for Boulder climbing*",
				default: "",
				validation: z.string({
					required_error: "Please choose a boulder climbing grading system",
				}),
				fieldType: "select",
				optionsConfig: {
					optionsType: "zustand",
					options: "boulderOptions",
				},
				conditionalRender: { fieldName: "boulder", fieldValue: true },
				preprocessInput: "boulderOption",
			},
			{
				name: "boulderMaxGrade",
				label: "What is the highest boulder grade you have climbed?*",
				default: "",
				validation: z.string({
					required_error: "Please select your max boulder grade",
				}),
				fieldType: "select",
				optionsConfig: {
					optionsType: "zustand",
					options: { fieldName: "boulderGrading" },
				},
				conditionalRender: {
					fieldName: "boulderGrading",
					fieldValue: "",
				},
				preprocessInput: "boulderGrade",
			},
			{
				name: "indoorBoulder",
				label: "Do you boulder indoors?",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "boulder",
					fieldValue: true,
				},
			},
			{
				name: "outdoorBoulder",
				label: "Do you boulder outdoors?",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "boulder",
					fieldValue: true,
				},
			},
			{
				name: "deepWaterSolo",
				label: "Do you Deep Water Solo?",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "outdoorBoulder",
					fieldValue: true,
				},
			},
			{
				name: "crashPadCount",
				label: "How many crash pads do you own?*",
				placeholder: "0",
				default: "",
				validation: z
					.string()
					.refine((str) => str.trim() !== "", {
						message: "Please enter a positive whole number",
					})
					.transform((str) => parseFloat(str))
					.refine((n) => Number.isInteger(n) && n >= 0, {
						message: "Input must be a positive whole number",
					}),
				conditionalRender: {
					fieldName: "outdoorBoulder",
					fieldValue: true,
				},
				fieldType: "text",
			},
		],
	},
	{
		sectionName: "Sport Climbing",
		fields: [
			{
				name: "sport",
				label: "Are you a Sport climber?",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
			},
			{
				name: "sportGrading",
				label: "Please select the grading style you prefer for Sport climbing*",
				default: "",
				validation: z.string({
					required_error: "Please choose a sport climbing grading system",
				}),
				fieldType: "select",
				optionsConfig: {
					optionsType: "zustand",
					options: "sportOptions",
				},
				conditionalRender: { fieldName: "sport", fieldValue: true },
				preprocessInput: "sportOption",
			},
			{
				name: "sportMaxGrade",
				label:
					"What is your max grade for your preferred style of sport climbing?*",
				default: "",
				validation: z.string({
					required_error: "Please choose a max grade",
				}),
				fieldType: "select",
				optionsConfig: {
					optionsType: "zustand",
					options: { fieldName: "sportGrading" },
				},
				conditionalRender: {
					fieldName: "sportGrading",
					fieldValue: "",
				},
				preprocessInput: "sportGrade",
			},
			{
				name: "indoorSport",
				label: "Do you sport climb indoors?",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: { fieldName: "sport", fieldValue: true },
			},
			{
				name: "outdoorSport",
				label: "Do you sport climb outdoors?",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: { fieldName: "sport", fieldValue: true },
			},
			{
				name: "lead",
				label: "Do you lead climb?",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "sport",
					fieldValue: true,
				},
			},
			{
				name: "trad",
				label: "Do you climb trad?",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "outdoorSport",
					fieldValue: true,
				},
			},
			{
				name: "multiPitch",
				label: "Do you climb multi-pitch?",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "outdoorSport",
					fieldValue: true,
				},
			},
			{
				name: "bigWall",
				label: "Do you climb big walls?",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "multiPitch",
					fieldValue: true,
				},
			},
			{
				name: "freeSolo",
				label: "Do you free solo?",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "sport",
					fieldValue: true,
				},
			},
		],
	},
	{
		sectionName: "Occupational Climbing",
		fields: [
			{
				name: "occupation",
				label: "Is climbing a part of your occupation? (Select all that apply)",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
			},
			{
				name: "indoorRoutesetter",
				label: "I am an indoor routesetter",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "occupation",
					fieldValue: true,
				},
			},
			{
				name: "outdoorRoutesetter",
				label: "I am an outdoor routesetter",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "occupation",
					fieldValue: true,
				},
			},
			{
				name: "coach",
				label: "I am a climbing coach/trainer",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "occupation",
					fieldValue: true,
				},
			},
			{
				name: "professional",
				label: "I am a professional climber",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "occupation",
					fieldValue: true,
				},
			},
			{
				name: "competitor",
				label: "I am a competitive climber",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "occupation",
					fieldValue: true,
				},
			},
			{
				name: "influencer",
				label: "I am an influencer",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "occupation",
					fieldValue: true,
				},
			},
			{
				name: "influencerLink",
				label: "Feel free to add a link to your page/site/account:",
				placeholder: "Enter a link here",
				default: "",
				validation: z.string().refine(
					(value) => {
						const isEmpty = value === "";
						if (!isEmpty) {
							try {
								new URL(value);
								return true;
							} catch {
								try {
									new URL("http://" + value);
									return true;
								} catch {
									return false;
								}
							}
						} else {
							return isEmpty;
						}
					},
					{
						message: "Please provide a valid url or leave the field empty",
					}
				),
				fieldType: "text",
				conditionalRender: { fieldName: "influencer", fieldValue: true },
			},
			{
				name: "commentator",
				label: "I am a commentator",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "occupation",
					fieldValue: true,
				},
			},
			{
				name: "medicalProfessional",
				label: "I am a climbing physical therapist/ medical professional",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "occupation",
					fieldValue: true,
				},
			},
			{
				name: "industry",
				label: "I work in the climbing industry (other)",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "occupation",
					fieldValue: true,
				},
			},
			{
				name: "cragLife",
				label: "I live/work at the crag(s)",
				default: false,
				validation: z.boolean(),
				fieldType: "checkbox",
				conditionalRender: {
					fieldName: "occupation",
					fieldValue: true,
				},
			},
		],
	},
	{
		sectionName: "Climbing Locations",
		fields: [
			{
				name: "locationsVisited",
				label: "Enter any outdoor climbing location(s) you like to go to:",
				default: [
					{
						location_name: "",
						metadata: { lat: 0, lng: 0 },
						total_climbs: 0,
						location_id: "",
					},
				],
				validation: z
					.array(
						z.object({
							__typename: z.string().optional(),
							location_name: z.string().optional(),
							metadata: z
								.object({
									__typename: z.string().optional(),
									lat: z.number().optional(),
									lng: z.number().optional(),
								})
								.optional(),
							total_climbs: z.number().optional(),
							location_id: z.string().optional(),
						})
					)
					.optional(),
				optionsConfig: {
					optionsType: "search",
					searchType: "outdoorLocation",
					firstInput: "Enter a climbing location...",
					query:
						"query LocationSearch($input: String!) {\
        areas(filter: { area_name: { match: $input } }, sort: {totalClimbs: -1}) {\
			location_name: area_name\
        metadata {\
            lat\
            lng\
        }\
        total_climbs: totalClimbs\
        location_id: uuid\
    }\
}",
				},
				fieldType: "search",
				preprocessInput: "outdoorLocation",
			},
			{
				name: "locationsInterested",
				label:
					"Enter any other outdoor climbing location(s) you are interested in:",
				default: [
					{
						location_name: "",
						metadata: { lat: 0, lng: 0 },
						total_climbs: 0,
						location_id: "",
					},
				],
				validation: z
					.array(
						z.object({
							__typename: z.string().optional(),
							location_name: z.string().optional(),
							metadata: z
								.object({
									__typename: z.string().optional(),
									lat: z.number().optional(),
									lng: z.number().optional(),
								})
								.optional(),
							total_climbs: z.number().optional(),
							location_id: z.string().optional(),
						})
					)
					.optional(),
				optionsConfig: {
					optionsType: "search",
					searchType: "outdoorLocation",
					firstInput: "Enter a climbing location...",
					query:
						"query LocationSearch($input: String!) {\
        areas(filter: { area_name: { match: $input } }, sort: {totalClimbs: -1}) {\
			location_name: area_name\
        metadata {\
            lat\
            lng\
        }\
        total_climbs: totalClimbs\
        location_id: uuid\
    }\
}",
				},
				fieldType: "search",
				preprocessInput: "outdoorLocation",
			},
			{
				name: "climbingGyms",
				label: "Enter any climbing gyms that you go to regularly:",
				default: [
					{
						location_name: "",
						region: "",
						location_id: 0,
					},
				],
				validation: z
					.array(
						z.object({
							location_name: z.string().optional(),
							region: z.string().optional(),
							location_id: z.number().optional(),
						})
					)
					.optional(),

				optionsConfig: {
					optionsType: "multiSearch",
					searchType: "indoorLocation",
					firstInput: "Enter a gym...",
					secondInput: "Enter a state/province...",
				},
				fieldType: "search",
				preprocessInput: "indoorLocation",
			},
		],
	},
];
