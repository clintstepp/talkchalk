import { z } from "zod";

// Theis type defines the verious allowed inputs for a form. Each one renders slightly differently
type FormFieldType =
	| "text"
	| "email"
	| "password"
	| "checkbox"
	| "date"
	| "select"
	| "file"
	| "search"
	| "textarea";

// A given section of inputs, contained by a Card component
export type FormSection = {
	sectionName: string;
	fields: FormFieldConfig[];
};

// The types of the data inside a given input field
export type InputTypes =
	| string
	| boolean
	| OutdoorLocation[]
	| IndoorLocation[]
	| RouteSearch[]
	| File
	| number
	| Date
	| undefined
	| [];

// Each type of field in a form has various props that are referenced when it is rendered
export type FormFieldConfig = {
	name: string; // The internal developer name of the field
	label: string; // The user-facing label for the field
	placeholder?: string; // Optional placeholder value for field
	default: InputTypes; // Default type of the field on render
	validation: z.ZodType<any, any>; // Zod validation schema of the field
	fieldType: FormFieldType; // Field type used in switch statement
	helpText?: string; // Optional help-text for the field
	conditionalRender?: {
		// Defines custom dependency logic for displaying the field, otherwise it is not rendered
		fieldName: string; // The name of the field that this field depends on
		fieldValue: InputTypes; // The expected value of the field, or "" if the specific value does not matter
	};
	optionsConfig?: // Extra options provided for certain complex fields (Dropdown Select, Custom Search)
	| ManualOptionsConfig
		| ZustandOptionsConfig
		| SearchOptionsConfig
		| MultiSearchOptionsConfig;
	preprocessInput?: // Custom pre-processing functions for certain fields before submitting to backend
	| "outdoorLocation" // Outdoor locations have lat/lon that are reverseGeoCoded into country, state, county
		| "indoorLocation" // indoor locations are already in db, only the id needs to be passed to the backend.
		| "route" // routes are also already in the db, only the id is needed
		| "file" // Files input are only placeholder path, the form submit event must be parsed to get the File object
		| "boulderOption" // Zustand store must be updated with the users preferred grading style
		| "sportOption" // Zustand store must be updated with the users preferred grading style
		| "boulderGrade" // Climbing grade must be normalized before being inserted into the database
		| "sportGrade" // Climbing grade must be normalized before being inserted into the database
		| "date"; // Dates have have times associated with them by default, backend expects only a date
};

type ManualOptionsConfig = {
	// Defines a manual list of values to display in a dropdown
	optionsType: "manual";
	options: { name: string; value: string }[];
};
export type SearchOptionsConfig = {
	// Defines props used in the custom search component
	optionsType: "search";
	firstInput: string;
	searchType: "outdoorLocation";
	query: string;
	sortField?: string;
};
export type MultiSearchOptionsConfig = {
	// Defines props used in the custom multi-field search component
	optionsType: "multiSearch";
	firstInput: string;
	secondInput: string;
	searchType: "indoorLocation" | "route";
	addButtonDisabled?: boolean;
};
type ZustandOptionsConfig = {
	// Defines props used to retrieve data from a zustand store
	optionsType: "zustand";
	options: string | { fieldName: string }; // Can retrieve data from zustand store based on a provided value, or can watch another field for the value.
};

export type OutdoorLocation = {
	// Defines the shape of the outdoor location data returned from the GQL query
	location_name: string;
	__typename?: string;
	metadata: {
		lat: number;
		lng: number;
		__typename?: string;
	};
	total_climbs: number;
	location_id: string;
};
export type RouteSearch = {
	// Defines the shape of the outdoor location data returned from the GQL query
	route_name: string;
	route_id: number;
	grade: number;
	area: string;
	boulder: boolean;
};

export type IndoorLocation = {
	// Defines the shape of the indoor location data returned from the API call
	location_name: string;
	region: string;
	location_id: number;
};

export type FormValues = Record<string, InputTypes>;
