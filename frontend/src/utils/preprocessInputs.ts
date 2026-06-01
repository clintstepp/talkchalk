import { reverseGeocode } from "src/api/geoServices";
import {
	FormFieldConfig,
	FormSection,
	FormValues,
	IndoorLocation,
	InputTypes,
	OutdoorLocation,
	RouteSearch,
} from "src/types/FormTypes";
import { useClimbingGradesStore } from "src/store";
import React from "react";
import { LocationDetails } from "src/types/ApiTypes";

export const preprocessFormData = (
	values: FormValues,
	e: React.BaseSyntheticEvent,
	sections: FormSection[]
) => {
	var currIndex = 0;
	sections.forEach((section: FormSection) => {
		section.fields.forEach((field: FormFieldConfig, index: number) => {
			if (field.preprocessInput && values[field.name]) {
				let fieldName = field.name;
				values[fieldName] = handlePreprocessing(
					fieldName,
					field.preprocessInput,
					values[fieldName],
					e
				);
			}
		});
	});
	return values;
};

const handlePreprocessing = (
	fieldName: string,
	parsingType: string,
	value: InputTypes,
	formEvent: React.BaseSyntheticEvent
) => {
	switch (parsingType) {
		case "outdoorLocation":
			var locationDetails: LocationDetails[] = [];
			(value as OutdoorLocation[])
				.filter((location: OutdoorLocation) => location.location_name)
				.map((location: OutdoorLocation) => {
					reverseGeocode({
						lat: location.metadata.lat,
						lon: location.metadata.lng,
					}).then((res) => {
						delete location.__typename;
						delete location.metadata.__typename;
						const resProps = res.features[0].properties;
						locationDetails.push({
							county: resProps.county,
							state: resProps.state_code,
							country: resProps.country_code,
							...location,
						});
					});
				});
			return locationDetails;
		case "indoorLocation":
			return (value as IndoorLocation[])
				.filter((location: IndoorLocation) => location.location_name)
				.map((location: IndoorLocation) => {
					return location.location_id;
				});
		case "route":
			return (value as RouteSearch[]).find(
				(route: RouteSearch) => route.route_name
			)?.route_id;
		case "date":
			return (value as Date).toISOString().slice(0, 10);
		case "file":
			let currIndex = 0;
			while (
				formEvent.target.length > currIndex &&
				formEvent.target[currIndex].name !== fieldName
			) {
				currIndex++;
			}
			if (currIndex < formEvent.target.length) {
				return formEvent.target[currIndex].files[0];
			} else return undefined;
		case "boulderOption":
			useClimbingGradesStore.getState().setActiveBoulderOption(value as string);
			return value;
		case "sportOption":
			useClimbingGradesStore.getState().setActiveSportOption(value as string);
			return value;
		case "boulderGrade":
			const relativeBoulderGrades =
				useClimbingGradesStore.getState().relativeBoulderGrades[
					useClimbingGradesStore.getState().activeBoulderOption
				];

			return relativeBoulderGrades.indexOf(value as string);
		case "sportGrade":
			const relativeSportGrades =
				useClimbingGradesStore.getState().relativeSportGrades[
					useClimbingGradesStore.getState().activeSportOption
				];
			return relativeSportGrades.indexOf(value as string);

		default:
			return "";
	}
};
