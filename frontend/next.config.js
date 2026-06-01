const path = require("path");

module.exports = {
	webpack: (config) => {
		config.resolve.alias["@/components"] = path.join(
			__dirname,
			"src/components/ui"
		);
		config.resolve.alias["@/utils"] = path.join(__dirname, "src/utils");
		return config;
	},
	publicRuntimeConfig: {
		auth0_domain: process.env.NEXT_PUBLIC_AUTH0_DOMAIN,
		auth0_client_id: process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID,
		NEXT_PUBLIC_OPENBETA_SERVER: process.env.NEXT_PUBLIC_OPENBETA_SERVER,
	},
	env: {
		NEXT_PUBLIC_OPENBETA_SERVER: process.env.NEXT_PUBLIC_OPENBETA_SERVER,
		GEOAPIFY_KEY: process.env.GEOAPIFY_KEY,
	},
};
