import apiClient from "./apiClient";
import {
	ApiValues,
	LoginApiProps,
	RegisterApiProps,
	RetrieveProviderUserDataProps,
} from "src/types/ApiTypes";

export const register = async ({
	email,
	password,
	authType,
}: RegisterApiProps) => {
	try {
		const response = await apiClient.post("/register", {
			email,
			password,
			authType,
		});
		return response.data;
	} catch (error) {
		console.error(error);
	}
};

//TODO, were these allowed to be undefined for a reason?
export const login = async ({ email, password, authType }: LoginApiProps) => {
	const response = await apiClient.post("/login", {
		email,
		password,
		authType,
	});
	return response.data;
};

export const enroll = async (data: ApiValues, jwt: string | undefined) => {
	if (data.profilePicture) {
		const profilePictureFile = data.profilePicture;
		// Upload the profile picture and await the response
		const photoResponse = await uploadPhoto(profilePictureFile as File, jwt);

		if (photoResponse && photoResponse.photo_url) {
			// Replace data.profilePicture with the returned photo ID
			data.profilePictureURL = photoResponse.photo_url;
		} else {
			// Handle error (e.g., show an error message to the user)
			console.error(" there was a problem with the form submission");
		}
	}
	delete data.profilePicture;
	try {
		const config = {
			headers: {
				Authorization: `Bearer ${jwt}`,
			},
		};
		const response = await apiClient.post("/enroll", data, config);
		return response.data;
	} catch (error) {
		console.error(error);
	}
};

export const uploadPhoto = async (
	profilePicture: File,
	jwt: string | undefined
) => {
	const formData = new FormData();
	formData.append("profilePicture", profilePicture);
	try {
		const config = {
			headers: {
				"Content-Type": "multipart/form-data",
				Authorization: `Bearer ${jwt}`,
			},
		};
		const response = await apiClient.post(
			"/upload-profile-photo",
			formData,
			config
		);
		return response.data;
	} catch (error) {
		console.error(error);
	}
};

export const retrieveProviderUserData = async (
	data: RetrieveProviderUserDataProps
) => {
	try {
		const response = await apiClient.post("retrieve-provider-user-data", data);
		return response.data;
	} catch (error) {
		console.error(error);
	}
};
