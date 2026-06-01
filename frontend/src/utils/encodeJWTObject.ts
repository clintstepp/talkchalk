import crypto from "crypto";
import { ExtendedToken } from "src/types/ExtendedNextAuth";

export const encodeJWTObject = (jwt: ExtendedToken | undefined) => {
	if (jwt) {
		const header = {
			alg: "HS512",
			typ: "JWT",
		};

		// This would be the decoded object you get from `getToken`
		const payload = {
			/* your payload here */
		};

		const base64Header = Buffer.from(JSON.stringify(header)).toString(
			"base64url"
		);
		const base64Payload = Buffer.from(JSON.stringify(jwt)).toString(
			"base64url"
		);

		const signature = crypto
			.createHmac("sha512", process.env.NEXTAUTH_SECRET || "")
			.update(`${base64Header}.${base64Payload}`)
			.digest("base64url");

		return `${base64Header}.${base64Payload}.${signature}`;
	} else return "";
};
