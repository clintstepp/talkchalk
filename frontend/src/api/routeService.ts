import { AxiosError } from "axios";
import apiClient from "./apiClient";
import { getRoutesApiProps } from "src/types/ApiTypes";

export const getUserRoutes = async (data: getRoutesApiProps) => {
	try {
		const config = {
			headers: {
				Authorization: `Bearer ${data.jwt}`,
			},
		};
		const response = await apiClient.get(`/user/${data.userId}/routes`, config);
		return response;
	} catch (error) {
		const axiosError = error as AxiosError;

		if (axiosError.response && axiosError.response.status === 404) {
			console.error(axiosError);
		} else {
			console.error(error);
		}
		return { data: [] };
	}
};
