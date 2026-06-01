import { Check, ChevronsUpDown, X } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useLazyQuery, gql } from "@apollo/client";

import {
	IndoorLocation,
	OutdoorLocation,
	RouteSearch,
} from "src/types/FormTypes";
import { HelpCircle } from "lucide-react";
import {
	Command,
	CommandGroup,
	CommandInput,
	CommandItem,
} from "@/components/command";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/tooltip";
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/form";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/popover";

import { Button } from "@/components/button";
import { useEffect, useRef, useState } from "react";
import { SearchGym, SearchRoute } from "src/api/geoServices";
import useStore, { UserStore } from "src/store";
import { useExtendedSession } from "src/hooks/useSessionAndRedirect";

export function CustomSearch({
	name,
	control,
	label,
	query,
	sortField,
	searchType,
	firstInput,
	secondInput,
	helpText,
	addButtonDisabled,
}: {
	name: string;
	control: any;
	label: string;
	query: string;
	firstInput: string;
	secondInput?: string;
	sortField?: string;
	searchType: "indoorLocation" | "outdoorLocation" | "route";
	helpText: string;
	addButtonDisabled: boolean;
}) {
	const { data: session, status } = useExtendedSession();
	const { getValues, setValue } = useFormContext();
	const relativeBoulderGrades = useRef<string[]>(
		useStore(
			(state) =>
				state.relativeBoulderGrades[
					UserStore((state) => state.user?.boulderGradePreference) ||
						"Hueco USA"
				]
		)
	);
	const relativeSportGrades = useRef<string[]>(
		useStore(
			(state) =>
				state.relativeSportGrades[
					UserStore((state) => state.user?.sportGradePreference) || "YDS USA"
				]
		)
	);

	const [inputValue, setInputValue] = useState("");
	const [secondInputValue, setSecondInputValue] = useState("");
	const [searchValues, setSearchValues] = useState([[""]]);
	const [popoverOpen, setPopoverOpen] = useState([false]);
	const [resultsLoading, setResultsLoading] = useState(false);
	const [getGQLResults, { loading, data: gqlResults }] = useLazyQuery(
		gql`
			${query || "query {__typename}"}
		`
	);
	const [results, setResults] = useState<
		OutdoorLocation[] | IndoorLocation[] | RouteSearch[]
	>([]);
	const [showOptions, setShowOptions] = useState(false);
	const [searched, setSearched] = useState(false);
	const [searchCount, setSearchCount] = useState(0);

	useEffect(() => {
		setResultsLoading(loading);
	}, [loading]);

	useEffect(() => {
		if (gqlResults) {
			if (sortField) {
				var results = [...gqlResults.areas].sort(
					(a, b) => b[sortField] - a[sortField]
				);
			} else {
				var results = [...gqlResults.areas];
			}
			setResults(results);
		}
	}, [gqlResults, searchCount]);

	const { fields } = useFieldArray({
		control: control,
		name: name,
	});

	const handlePopoverChange = (index: number) => {
		setPopoverOpen((prevState) => {
			// Make a copy of the array
			let newState = [...prevState];
			// Toggle the value at the specific index
			newState[index] = !newState[index];
			// Return the updated state
			return newState;
		});
	};

	const handleSearch = (input: string, index: number, fieldNumber: number) => {
		setSearchValues((prevValues) => {
			// Create a copy of the array
			let newValues = [...prevValues];

			// Update the specific index
			newValues[index][fieldNumber] = input;

			// Return the updated array
			return newValues;
		});
		if (fieldNumber == 0) {
			setInputValue(input);
		} else if (fieldNumber == 1) {
			setSecondInputValue(input);
		}
	};
	const handleSearchClick = async (index: number) => {
		setSearched(true);
		if (searchType == "outdoorLocation") {
			getGQLResults({ variables: { input: inputValue } });
		} else if (searchType == "indoorLocation") {
			setResultsLoading(true);
			const results = await SearchGym({
				location_name: inputValue,
				region: secondInputValue,
				jwt: session?.jwt,
			});
			setResults(results);
			setResultsLoading(false);
		} else if (searchType == "route") {
			setResultsLoading(true);
			const results = await SearchRoute({
				route_name: inputValue,
				area: secondInputValue,
				jwt: session?.jwt,
			});
			setResults(results);
			setResultsLoading(false);
		}
		setSearchCount((prevCount) => prevCount + 1);
	};

	const handleSelect = (
		index: number,
		selection: OutdoorLocation | IndoorLocation | RouteSearch
	) => {
		setValue(`${name}[${index}]`, selection);
	};

	return (
		<div className="flex flex-col items-center justify-center">
			<FormLabel className="mb-3">
				{label}{" "}
				{helpText && (
					<TooltipProvider>
						<Tooltip>
							<TooltipTrigger>
								<HelpCircle className="inline w-3.5 h-3.5 relative bottom-2" />
							</TooltipTrigger>
							<TooltipContent>
								<p className="w-[300px] break-word whitespace-pre-line">
									{helpText}
								</p>
							</TooltipContent>
						</Tooltip>
					</TooltipProvider>
				)}
			</FormLabel>

			{fields.map((field, index) => (
				<div key={`locationField-${index}`}>
					<FormField
						name={name}
						control={control}
						render={({ field }) => (
							<FormItem className="flex flex-col lg:w-[450px] w-64">
								<Popover
									open={popoverOpen[index]}
									onOpenChange={() => {
										handlePopoverChange(index);
									}}
								>
									<PopoverTrigger asChild>
										<FormControl>
											<Button
												variant="outline"
												role="combobox"
												className="lg:w-[450px] w-64 justify-between text-left"
												onClick={(e) =>
													getValues(name)[index]?.location_name
														? e.preventDefault()
														: focus
												}
											>
												{searchValues[index] && searchValues[index][0]
													? searchValues[index][0] +
													  (searchValues[index][1]
															? ", " +
															  searchValues[index][1] +
															  (searchValues[index][2]
																	? " - " + searchValues[index][2]
																	: "")
															: "")
													: "Search"}

												{getValues(name)[index]?.location_name ||
												index !== 0 ? (
													<X
														onClick={(e) => {
															e.preventDefault();
															let valuesArray = [...getValues(name)];
															valuesArray.splice(index, 1);
															if (valuesArray.length == 0) {
																let emptyField =
																	searchType == "outdoorLocation"
																		? {
																				location_name: "",
																				metadata: {
																					lat: 0,
																					lng: 0,
																				},
																				total_climbs: 0,
																				location_id: "",
																		  }
																		: searchType == "indoorLocation"
																		? {
																				location_name: "",
																				region: "",
																				location_id: 0,
																		  }
																		: {
																				route_name: "",
																				area: "",
																				grade: 0,
																				route_id: 0,
																		  };
																valuesArray.push(emptyField);
															}
															setValue(name, valuesArray),
																setSearchValues((prevValues) => {
																	let newValues = [...prevValues];
																	newValues.splice(index, 1);
																	if (newValues.length == 0) {
																		newValues.push(
																			searchType == "outdoorLocation"
																				? [""]
																				: searchType == "indoorLocation"
																				? ["", ""]
																				: ["", "", ""]
																		);
																	}
																	return newValues;
																});
														}}
														className="ml-auto"
													></X>
												) : (
													<ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
												)}
											</Button>
										</FormControl>
									</PopoverTrigger>
									<FormMessage>
										{control?.form?.formState?.errors[`${name}[${index}]`]
											?.message || " "}
									</FormMessage>
									<PopoverContent className="lg:w-[450px] w-64 p-0">
										<Command
											key={results.length}
											className="lg:w-80 w-60 mx-auto"
										>
											<CommandInput
												value={searched ? "" : inputValue}
												onValueChange={(input) => {
													handleSearch(input, index, 0);
												}}
												onFocus={() => {
													setSearched(false);
													setShowOptions(true);
												}}
												onBlur={() => {
													setShowOptions(true);
												}}
												placeholder={inputValue ? inputValue : firstInput}
											/>
											{(searchType == "indoorLocation" ||
												searchType == "route") && (
												<CommandInput
													value={searched ? "" : secondInputValue}
													onValueChange={(input) => {
														handleSearch(input, index, 1);
													}}
													onFocus={() => {
														setSearched(false);
														setShowOptions(true);
													}}
													onBlur={() => {
														setShowOptions(true);
													}}
													placeholder={
														secondInputValue ? secondInputValue : secondInput
													}
												/>
											)}
											<Button
												onClick={() => {
													handleSearchClick(index);
												}}
											>
												Search
											</Button>
											{!resultsLoading && searched && results.length == 0 && (
												<p className="mx-auto mt-2">No results found</p>
											)}
											{showOptions && (
												<CommandGroup className="max-h-[200px] overflow-y-auto">
													{resultsLoading ? (
														<div>Loading...</div>
													) : searchType == "outdoorLocation" ? (
														(results as OutdoorLocation[]).map(
															(location: OutdoorLocation) => (
																<CommandItem
																	value={location.location_id}
																	key={location.location_id}
																	onSelect={() => {
																		handleSelect(index, location);
																		setShowOptions(false);
																		handlePopoverChange(index);
																		setInputValue("");
																		setSearchValues((prevValues) => {
																			let newValues = [...prevValues];
																			newValues[index][0] =
																				location.location_name;
																			return newValues;
																		});
																		setResults([]);
																	}}
																>
																	<Check className="mr-2 h-4 w-4" />
																	{location.location_name} - Total Climbs:{" "}
																	{location.total_climbs}
																</CommandItem>
															)
														)
													) : searchType == "indoorLocation" ? (
														(results as IndoorLocation[]).map(
															(location: IndoorLocation) => (
																<CommandItem
																	value={String(location.location_id)}
																	key={location.location_id}
																	onSelect={() => {
																		handleSelect(index, location);
																		setShowOptions(false);
																		handlePopoverChange(index);
																		setInputValue("");
																		setSecondInputValue("");
																		setSearchValues((prevValues) => {
																			let newValues = [...prevValues];

																			newValues[index] = [
																				location.location_name,
																				location.region,
																			];
																			return newValues;
																		});
																		setResults([]);
																	}}
																>
																	<Check className="mr-2 h-4 w-4" />
																	{location.location_name}, {location.region}
																</CommandItem>
															)
														)
													) : (
														(results as RouteSearch[]).map(
															(route: RouteSearch) => (
																<CommandItem
																	value={String(route.route_id)}
																	key={route.route_id}
																	onSelect={() => {
																		handleSelect(index, route);
																		setShowOptions(false);
																		handlePopoverChange(index);
																		setInputValue("");
																		setSecondInputValue("");
																		setSearchValues((prevValues) => {
																			let newValues = [...prevValues];

																			newValues[index] = [
																				route.route_name,
																				route.area,
																				route.boulder
																					? relativeBoulderGrades.current[
																							route.grade
																					  ]
																					: relativeSportGrades.current[
																							route.grade
																					  ],
																			];
																			return newValues;
																		});
																		setResults([]);
																	}}
																>
																	<Check className="mr-2 h-4 w-4" />
																	{route.route_name}, {route.area} -{" "}
																	{route.boulder
																		? relativeBoulderGrades.current[route.grade]
																		: relativeSportGrades.current[route.grade]}
																</CommandItem>
															)
														)
													)}
												</CommandGroup>
											)}
										</Command>
									</PopoverContent>
								</Popover>
							</FormItem>
						)}
					/>
				</div>
			))}
			{!addButtonDisabled && (
				<Button
					className="mb-5"
					onClick={(e) => {
						e.preventDefault();
						let emptyField =
							searchType == "outdoorLocation"
								? {
										location_name: "",
										metadata: { lat: 0, lng: 0 },
										total_climbs: 0,
										location_id: "",
								  }
								: searchType == "indoorLocation"
								? {
										location_name: "",
										region: "",
										location_id: 0,
								  }
								: {
										route_name: "",
										area: "",
										route_id: 0,
										grade: 0,
										boulder: false,
								  };
						let valuesArray = [...getValues(name)];
						valuesArray.push(emptyField);
						setValue(name, valuesArray);

						setSearchValues((prevValues) => {
							let newValues = [...prevValues];

							newValues.push(["", ""]);
							return newValues;
						});
						setResults([]);
					}}
					variant="outline"
				>
					+
				</Button>
			)}
		</div>
	);
}

export default CustomSearch;
