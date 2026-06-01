import { FormFieldConfig } from "src/types/FormTypes";

// Custom type guard to check if optionsType is provided on a given field
export function hasOptionsType(
	field: FormFieldConfig
): field is FormFieldConfig & {
	optionsType: "manual" | "zustand";
	options: any;
} {
	return "optionsType" in field;
}
