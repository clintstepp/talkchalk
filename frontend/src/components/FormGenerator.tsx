import {
	FieldValues,
	SubmitHandler,
	useForm,
	useWatch,
	FormProvider,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z, ZodSchema } from "zod";
import { AlertCircle, X } from "lucide-react";
import classnames from "classnames";
import { Button } from "@/components/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/card";
import useStore from "src/store";
import { Form } from "@/components/form";
import { FormFieldConfig, FormSection } from "src/types/FormTypes";
import { useEffect, useState } from "react";
import React from "react";
import { FieldGenerator } from "./FieldGenerator";
import { hasOptionsType } from "@/utils/hasOptionsType";

type FormGeneratorProps<T extends Record<string, any>> = {
	formTitle?: string;
	formSubTitle?: string;
	formSections: FormSection[];
	onSubmit: (data: T, e: React.BaseSyntheticEvent) => Promise<void>;
	submitLabel: string;
	allowClose?: boolean;
	onClose?: () => void;
};

const FormGenerator = <T extends Record<string, any>>({
	formTitle,
	formSubTitle,
	formSections,
	onSubmit,
	submitLabel,
	allowClose,
	onClose,
}: FormGeneratorProps<T>) => {
	const [formHasError, setFormHasError] = useState(false);
	const optionsStore = useStore((state) => state.options);
	const [zustandWatchFields, setZustandWatchFields] = useState<{
		[key: string]: any;
	}>({});

	const defaultValues = formSections.reduce((acc, { fields }) => {
		return {
			...acc,
			...fields.reduce((acc, field) => {
				return {
					...acc,
					[field.name]: field.default,
				};
			}, {}),
		};
	}, {});

	const updatedFormSections = formSections.map((section) => ({
		...section,
		fields: Object.values(section.fields).map((field) => {
			if (hasOptionsType(field) && field.optionsType === "zustand") {
				return {
					...field,
					options: optionsStore[field.options],
				};
			}
			return field;
		}),
	}));

	const generateSchema = (): ZodSchema<FieldValues> => {
		return z.object(
			Object.fromEntries(
				formSections.flatMap(({ fields }) =>
					fields
						.filter((field) => {
							if (field.conditionalRender) {
								const watchField = form?.watch(
									field.conditionalRender.fieldName
								);
								return (
									watchField &&
									(watchField === field.conditionalRender.fieldValue ||
										field.conditionalRender.fieldValue == "")
								);
							}
							return true;
						})
						.map((field) => [field.name, field.validation])
				)
			)
		);
	};

	const [formSchema, setFormSchema] =
		useState<ZodSchema<FieldValues>>(generateSchema);

	const form = useForm<FieldValues>({
		resolver: zodResolver(formSchema),
		defaultValues,
	});
	useEffect(() => {
		if (
			form.formState.errors &&
			Object.keys(form.formState.errors).length > 0
		) {
			setFormHasError(true);
		} else {
			setFormHasError(false);
		}
	}, [Object.keys(form.formState.errors).length]);

	const dependentFields = formSections.flatMap((section) =>
		Object.values(section.fields)
			.filter((field) => field.conditionalRender)
			.map((field) =>
				field.conditionalRender ? field.conditionalRender.fieldName : ""
			)
			.filter(Boolean)
	);

	const dependentWatch = useWatch({
		control: form.control,
		name: dependentFields,
		defaultValue: {},
	});

	useEffect(() => {
		setFormSchema(generateSchema());
	}, [dependentWatch]);

	const zustandFields = formSections.flatMap((section) =>
		Object.values(section.fields)
			.filter(
				(field) =>
					field.optionsConfig?.optionsType == "zustand" &&
					typeof field.optionsConfig?.options == "object" &&
					field.optionsConfig?.options.fieldName
			)
			.map((field) =>
				field.optionsConfig?.optionsType == "zustand" &&
				typeof field.optionsConfig?.options === "object"
					? field.optionsConfig?.options.fieldName
					: ""
			)
	);

	const zustandWatch = useWatch({
		control: form.control,
		name: zustandFields,
		defaultValue: {},
	});

	useEffect(() => {
		let updatedWatchedFields: { [key: string]: any } = {};
		zustandFields.forEach((field, index) => {
			updatedWatchedFields[field] = zustandWatch[index];
		});
		setZustandWatchFields((oldWatchedFields) => {
			if (
				JSON.stringify(oldWatchedFields) !==
				JSON.stringify(updatedWatchedFields)
			) {
				return updatedWatchedFields;
			}
			return oldWatchedFields;
		});
	}, [zustandWatch]);

	return (
		<div className="flex flex-col items-center py-2 mx-auto">
			{formTitle && (
				<h3 className="mt-6 mb-2 text-3xl min-w-full font-bold text-center text-slate-700">
					{formTitle}
				</h3>
			)}
			{formSubTitle && (
				<h4 className="mt-0 mb-0 text-xs min-w-full font-bold text-center text-slate-700">
					{formSubTitle}
				</h4>
			)}
			<FormProvider {...form}>
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(onSubmit as SubmitHandler<FieldValues>)}
						className="flex flex-col items-center"
					>
						{Object.values(updatedFormSections).map((formSection, index) => {
							return (
								<Card
									key={formSection.sectionName}
									className={"lg:w-[600px] w-80 my-5"}
								>
									<CardHeader className="pb-0">
										<CardTitle className="flex items-center justify-center text-slate-700 mb-5">
											<div className="flex-grow text-center">
												{formSection.sectionName}
											</div>
											{allowClose && index == 0 && (
												<X
													onClick={() => {
														onClose ? onClose() : "";
													}}
													className="w-5 h-5 cursor-pointer hover:bg-[#444444] hover:text-white transition duration-200 rounded"
												/>
											)}
										</CardTitle>
									</CardHeader>
									<CardContent className="flex flex-col items-center">
										{Object.values(formSection.fields).map((formField) => {
											const watchField: any = formField.conditionalRender
												? form.watch(formField.conditionalRender.fieldName)
												: null;

											useEffect(() => {
												if (
													watchField &&
													(watchField ===
														formField.conditionalRender?.fieldValue ||
														formField.conditionalRender?.fieldValue === "")
												) {
													form.register(formField.name);
													form.resetField(formField.name, {
														defaultValue: formField.default,
													});
												} else {
													form.unregister(formField.name, { keepValue: false });
												}
											}, [form.register, form.unregister, watchField]);
											if (
												!formField.conditionalRender ||
												(watchField &&
													(watchField ===
														formField.conditionalRender.fieldValue ||
														formField.conditionalRender.fieldValue === ""))
											) {
												return (
													<FieldGenerator
														key={formField.name}
														formField={formField}
														form={form}
														zustandWatchFields={zustandWatchFields}
														optionsStore={optionsStore}
													></FieldGenerator>
												);
											} else {
												return (
													<React.Fragment key={formField.name}></React.Fragment>
												);
											}
										})}
									</CardContent>
									{allowClose && index == formSections.length - 1 && (
										<div className="flex flex-col items-center">
											<Button
												type="submit"
												disabled={formHasError}
												className={classnames(
													"my-5 px-12 w-30 py-3 font-bold text-white bg-blue-700 rounded hover:bg-blue-500",
													{
														"animate-shake": formHasError, // Apply the shake animation if there's an error
														disabled: formHasError, // Optional: make the button appear disabled
													}
												)}
											>
												{submitLabel}
											</Button>
										</div>
									)}
								</Card>
							);
						})}
						{!allowClose && (
							<Button
								type="submit"
								disabled={formHasError}
								className={classnames(
									"my-10 mb-60 px-12 w-60 py-3 font-bold text-white bg-blue-700 rounded hover:bg-blue-500",
									{
										"animate-shake": formHasError, // Apply the shake animation if there's an error
										disabled: formHasError, // Optional: make the button appear disabled
									}
								)}
							>
								{submitLabel}
							</Button>
						)}
					</form>
				</Form>
			</FormProvider>
		</div>
	);
};

export default FormGenerator;
