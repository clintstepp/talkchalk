import axios, { AxiosResponse, AxiosError } from "axios";
import { ApiValues } from "src/types/ApiTypes";
import { RouteSearch } from "src/types/FormTypes";

interface ReverseGeocodeParams {
	lat: number;
	lon: number;
	jwt: string | undefined;
}
interface SearchGymProps {
	location_name: string;
	region?: string;
	jwt: string | undefined;
}
interface SearchRouteProps {
	route_name: string;
	area?: string;
	jwt: string | undefined;
}
interface deleteUserRouteProps {
	userId: number;
	routeId: number;
	jwt: string;
}

export const SearchGym = async ({
	location_name,
	region,
	jwt,
}: SearchGymProps): Promise<any> => {
	try {
		const config = {
			method: "get",
			url:
				`http://localhost:8000/gym_search?location_name=${location_name}` +
				(region ? `&region=${region}` : ""),
			headers: {
				Authorization: `Bearer ${jwt}`,
			},
		};
		const response = await axios(config);
		return response.data;
	} catch (error) {
		const axiosError = error as AxiosError;

		if (axiosError.response && axiosError.response.status === 404) {
			// Handle the case where no data was found
			return [];
		} else {
			// Handle other errors
			return [];
		}
	}
};
export const SearchRoute = async ({
	route_name,
	area,
	jwt,
}: SearchRouteProps): Promise<RouteSearch[]> => {
	try {
		const config = {
			method: "get",
			url:
				`http://localhost:8000/route_search?` +
				(route_name ? `route_name=${route_name}${area ? "&" : ""}` : "") +
				(area ? `area=${area}` : ""),
			headers: {
				Authorization: `Bearer ${jwt}`,
			},
		};
		const response = await axios(config);
		return response.data;
	} catch (error) {
		const axiosError = error as AxiosError;

		if (axiosError.response && axiosError.response.status === 404) {
			// Handle the case where no data was found
			return [];
		} else {
			// Handle other errors
			return [];
		}
	}
};
export const RouteInsert = async (
	data: ApiValues,
	jwt: string | undefined
): Promise<any> => {
	try {
		const config = {
			method: "post",
			url: `http://localhost:8000/insert-route`,
			headers: {
				Authorization: `Bearer ${jwt}`,
			},
		};
		const response = await axios(config);
		return response.data;
	} catch (error) {
		const axiosError = error as AxiosError;

		if (axiosError.response && axiosError.response.status === 404) {
			// Handle the case where no data was found
			return [];
		} else {
			// Handle other errors
			return [];
		}
	}
};

export const deleteUserRoute = async (
	data: deleteUserRouteProps
): Promise<any> => {
	try {
		const config = {
			method: "delete",
			url: `http://localhost:8000/user/${data.userId}/delete-route/${data.routeId}`,
			headers: {
				Authorization: `Bearer ${data.jwt}`,
			},
		};
		const response = await axios(config);
		if (response) {
			return true;
		} else return false;
	} catch (error) {
		console.log(error);
		return false;
	}
};

export const reverseGeocode = async ({
	lat,
	lon,
	jwt,
}: ReverseGeocodeParams): Promise<any> => {
	const config = {
		method: "get",
		url: `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&apiKey=${process.env.GEOAPIFY_KEY}`,
		headers: {
			Authorization: `Bearer ${jwt}`,
		},
	};

	try {
		const response: AxiosResponse<any> = await axios(config);
		return response.data;
	} catch (error) {
		console.error(error);
		throw error;
	}
};
