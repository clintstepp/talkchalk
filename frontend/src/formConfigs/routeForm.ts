import { FormSection } from "src/types/FormTypes";
import { z } from "zod";

export const routeSections: FormSection[] = [
	{
		sectionName: "Search for a Route",
		fields: [
			{
				name: "route",
				label:
					"Enter the route name and optionally the area name of the route*",
				default: [
					{
						route_name: "",
						area: "",
						route_id: 0,
						grade: 0,
						boulder: false,
					},
				],
				validation: z.array(
					z.object({
						route_name: z
							.string()
							.refine((value) => value.trim() !== "", {
								message: "This is not valid",
							}),
						area: z.string(),
						route_id: z.number(),
						grade: z.number(),
						boulder: z.boolean(),
					})
				),
				optionsConfig: {
					optionsType: "multiSearch",
					searchType: "route",
					firstInput: "Enter a route name...",
					secondInput: "Enter a climbing area...",
					addButtonDisabled: true,
				},
				fieldType: "search",
				preprocessInput: "route",
			},
			{
				name: "description",
				label: "You can add a description to this climb if you want",
				placeholder: "Enter your description here...",
				default: "",
				validation: z.string().optional(),
				fieldType: "textarea",
			},
		],
	},
];
