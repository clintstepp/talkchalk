import { FieldValues, UseFormReturn } from "react-hook-form";
import { Calendar as CalendarIcon, HelpCircle } from "lucide-react";
import { Button } from "@/components/button";
import { format } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/popover";
import { Calendar } from "@/components/calendar";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/tooltip";
import { Textarea } from "@/components/textarea";

import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from "@/components/select";
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/form";
import { Input } from "@/components/input";
import { Checkbox } from "@/components/checkbox";
import {
	FormFieldConfig,
	MultiSearchOptionsConfig,
	SearchOptionsConfig,
} from "src/types/FormTypes";
import { useState } from "react";
import CustomSearch from "./CustomSearch";
import React from "react";

type FieldGeneratorProps = {
	formField: FormFieldConfig;
	form: UseFormReturn<FieldValues, any, undefined>;
	optionsStore: {
		[key: string]: {
			name: string;
			value: string;
		}[];
	};
	zustandWatchFields: {
		[key: string]: any;
	};
};
export const FieldGenerator = ({
	formField,
	form,
	optionsStore,
	zustandWatchFields,
}: FieldGeneratorProps) => {
	const [displayedMonth, setDisplayedMonth] = useState(new Date());

	const handleYearChange = (value: string) => {
		const year = Number(value);
		setDisplayedMonth(new Date(year, displayedMonth.getMonth()));
	};
	switch (formField.fieldType) {
		case "text":
		case "email":
		case "password":
			return (
				<FormField
					control={form.control}
					name={formField.name}
					render={({ field }) => (
						<FormItem className="lg:w-[450px] w-64 mt-3">
							<FormLabel className="self-center">
								{formField.label}{" "}
								{formField.helpText && (
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger>
												<HelpCircle className="inline w-3.5 h-3.5 relative bottom-2" />
											</TooltipTrigger>
											<TooltipContent>
												<p className="w-[300px] break-word whitespace-pre-line">
													{formField.helpText}
												</p>
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								)}
							</FormLabel>
							<FormControl>
								<Input
									placeholder={formField.placeholder}
									{...field}
									value={field.value || formField.default}
									type={formField.fieldType}
								/>
							</FormControl>
							<FormMessage>
								{(form.formState.errors[formField.name]?.message as string) ||
									" "}
							</FormMessage>
						</FormItem>
					)}
				/>
			);
		case "checkbox":
			return (
				<FormField
					control={form.control}
					name={formField.name}
					render={({ field }) => (
						<FormItem
							className="cursor-pointer my-2 lg:w-[450px] w-64 flex flex-row items-center space-x-auto space-y-0 rounded-md border p-4 mt-3"
							onClick={(e) => {
								if (e.target === e.currentTarget) {
									field.onChange({
										target: {
											value: !field.value,
										},
									} as any);
								}
							}}
						>
							<FormLabel
								className="self-center cursor-pointer px-2"
								onClick={(e) => {
									e.stopPropagation();
									field.onChange({
										target: {
											value: !field.value,
										},
									} as any);
								}}
							>
								{formField.label}{" "}
								{formField.helpText && (
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger>
												<HelpCircle className="inline w-3.5 h-3.5 relative bottom-2" />
											</TooltipTrigger>
											<TooltipContent>
												<p className="w-[300px] break-word whitespace-pre-line">
													{formField.helpText}
												</p>
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								)}
							</FormLabel>
							<FormControl className="ml-auto mr-0 self-center">
								<Checkbox
									className=""
									id={formField.name}
									name={formField.name}
									checked={
										field.value !== undefined ? field.value : formField.default
									}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
							<FormMessage>
								{(form.formState.errors[formField.name]?.message as string) ||
									" "}
							</FormMessage>
						</FormItem>
					)}
				/>
			);
		case "date":
			return (
				<FormField
					control={form.control}
					name={formField.name}
					render={({ field }) => {
						const [isOpen, setIsOpen] = useState(false);

						const closePopover = () => {
							setIsOpen(false);
						};
						return (
							<FormItem className="lg:w-[450px] w-64 mt-3">
								<FormLabel className="self-center">
									{formField.label}{" "}
									{formField.helpText && (
										<TooltipProvider>
											<Tooltip>
												<TooltipTrigger>
													<HelpCircle className="inline w-3.5 h-3.5 relative bottom-2" />
												</TooltipTrigger>
												<TooltipContent>
													<p className="w-[300px] break-word whitespace-pre-line">
														{formField.helpText}
													</p>
												</TooltipContent>
											</Tooltip>
										</TooltipProvider>
									)}
								</FormLabel>
								<FormControl>
									<Popover open={isOpen} onOpenChange={setIsOpen}>
										<PopoverTrigger asChild>
											<Button
												variant={"outline"}
												className="lg:w-[450px] w-64 justify-start text-left font-normal"
											>
												{field.value ? (
													format(new Date(field.value), "PPP")
												) : (
													<span>Pick a date</span>
												)}
												<CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
											</Button>
										</PopoverTrigger>
										<PopoverContent className="w-auto p-0 min-h-[410px]">
											<Select
												defaultValue={
													field.value
														? String(field.value.getFullYear())
														: String(new Date().getFullYear())
												}
												onValueChange={handleYearChange}
											>
												<SelectTrigger className="w-60 mx-auto mt-5 ml-auto mr-auto">
													<SelectValue
														placeholder={
															field.value
																? (field.value.getFullYear() as string)
																: "Select a year"
														}
													/>
												</SelectTrigger>
												<SelectContent className="max-h-[200px] overflow-auto">
													<SelectGroup>
														<SelectLabel>Years</SelectLabel>
														{Array.from(
															{
																length: 100,
															},
															(_, i) => new Date().getFullYear() - i
														).map((year) => (
															<SelectItem
																key={year}
																value={year.toString()}
																// isSelected={
																// 	field.value &&
																// 	field.value.getFullYear() == year
																// }
															>
																{year}
															</SelectItem>
														))}
													</SelectGroup>
												</SelectContent>
											</Select>
											<Calendar
												month={displayedMonth}
												onMonthChange={(month) => setDisplayedMonth(month)}
												mode="single"
												selected={
													field.value ? new Date(field.value) : undefined
												}
												onSelect={(date) => {
													field.onChange(date);
													closePopover();
												}}
												disabled={(date) =>
													date > new Date() || date < new Date("1900-01-01")
												}
												initialFocus
											/>
										</PopoverContent>
									</Popover>
								</FormControl>
								<FormMessage>
									{(form.formState.errors[formField.name]?.message as string) ||
										" "}
								</FormMessage>
							</FormItem>
						);
					}}
				/>
			);
		case "file":
			return (
				<FormField
					control={form.control}
					name={formField.name}
					render={({ field }) => (
						<FormItem className="lg:w-[450px] w-64 mt-3">
							<FormLabel className="self-center">
								{formField.label}{" "}
								{formField.helpText && (
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger>
												<HelpCircle className="inline w-3.5 h-3.5 relative bottom-2" />
											</TooltipTrigger>
											<TooltipContent>
												<p className="w-[300px] break-word whitespace-pre-line">
													{formField.helpText}
												</p>
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								)}
							</FormLabel>
							<FormControl>
								<Input
									className="cursor-pointer"
									id={formField.name}
									type="file"
									placeholder={formField.placeholder}
									{...field}
								/>
							</FormControl>
							<FormMessage>
								{(form.formState.errors[formField.name]?.message as string) ||
									" "}
							</FormMessage>
						</FormItem>
					)}
				/>
			);
		case "select":
			return (
				<FormField
					control={form.control}
					name={formField.name}
					render={({ field }) => (
						<FormItem className="lg:w-[450px] w-64 mt-3">
							<FormLabel className="self-center">
								{formField.label}{" "}
								{formField.helpText && (
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger>
												<HelpCircle className="inline w-3.5 h-3.5 relative bottom-2" />
											</TooltipTrigger>
											<TooltipContent>
												<p className="w-[300px] break-word whitespace-pre-line">
													{formField.helpText}
												</p>
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								)}
							</FormLabel>
							<FormControl>
								<Select
									onValueChange={field.onChange}
									defaultValue={""}
									name={field.name}
								>
									<SelectTrigger>
										<SelectValue placeholder={formField.placeholder} />
									</SelectTrigger>
									<SelectContent className="max-h-[200px] overflow-auto">
										{formField.optionsConfig &&
											(formField.optionsConfig.optionsType === "zustand"
												? typeof formField.optionsConfig.options == "string"
													? optionsStore[formField.optionsConfig.options]
													: optionsStore[
															zustandWatchFields[
																formField.optionsConfig.options.fieldName
															]
													  ] || []
												: formField.optionsConfig.optionsType === "manual"
												? formField.optionsConfig.options
												: []
											).map(
												(
													option: {
														name: string;
														value: string;
													},
													index: number
												) => (
													<div key={index}>
														<SelectItem value={option.value}>
															{option.name}
														</SelectItem>
													</div>
												)
											)}
									</SelectContent>
								</Select>
							</FormControl>
							<FormMessage>
								{(form.formState.errors[formField.name]?.message as string) ||
									" "}
							</FormMessage>
						</FormItem>
					)}
				/>
			);
		case "search":
			return (
				<CustomSearch
					name={formField.name}
					query={(formField.optionsConfig as SearchOptionsConfig).query}
					searchType={
						(
							formField.optionsConfig as
								| SearchOptionsConfig
								| MultiSearchOptionsConfig
						).searchType
					}
					sortField={
						formField.optionsConfig?.optionsType == "search" &&
						formField.optionsConfig?.searchType == "outdoorLocation"
							? formField.optionsConfig?.sortField
							: ""
					}
					firstInput={
						formField.optionsConfig?.optionsType == "search" ||
						formField.optionsConfig?.optionsType == "multiSearch"
							? formField.optionsConfig.firstInput
							: ""
					}
					secondInput={
						formField.optionsConfig?.optionsType == "multiSearch"
							? formField.optionsConfig.secondInput
							: ""
					}
					addButtonDisabled={
						formField.optionsConfig?.optionsType == "multiSearch" &&
						formField.optionsConfig?.addButtonDisabled
							? formField.optionsConfig?.addButtonDisabled
							: false
					}
					control={form.control}
					label={formField.label}
					helpText={formField.helpText || ""}
				></CustomSearch>
			);
		case "textarea":
			return (
				<FormField
					control={form.control}
					name={formField.name}
					render={({ field }) => (
						<FormItem className="lg:w-[450px] w-64 mt-3">
							<FormLabel className="self-center">
								{formField.label}{" "}
								{formField.helpText && (
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger>
												<HelpCircle className="inline w-3.5 h-3.5 relative bottom-2" />
											</TooltipTrigger>
											<TooltipContent>
												<p className="w-[300px] break-word whitespace-pre-line">
													{formField.helpText}
												</p>
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								)}
							</FormLabel>
							<FormControl>
								<Textarea
									placeholder={formField.placeholder}
									className="resize-none"
									{...field}
								/>
							</FormControl>
							<FormMessage>
								{(form.formState.errors[formField.name]?.message as string) ||
									" "}
							</FormMessage>
						</FormItem>
					)}
				/>
			);
		default:
			return <React.Fragment></React.Fragment>;
	}
};
