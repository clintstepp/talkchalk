import React, { useState } from "react";
import { BounceLoader } from "react-spinners";
import { useSessionWithRedirect } from "src/hooks/useSessionAndRedirect";
import { override } from "src/styles/loader";

const Explore: React.FC = () => {
	const [loading, setLoading] = useState<boolean>(true);
	useSessionWithRedirect((session, loadPage) => {
		if (loadPage) {
			setLoading(false);
		}
	});
	return loading ? (
		<BounceLoader
			className="m-auto"
			color={"black"}
			loading={loading}
			cssOverride={override}
			aria-label="Loading Spinner"
			data-testid="loader"
		/>
	) : (
		<>
			<p>Explore page</p>
		</>
	);
};

export default Explore;
