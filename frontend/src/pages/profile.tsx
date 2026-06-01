import React, { useEffect, useState } from "react";
import FriendsList from "../components/FriendsList";
import { useRouter } from "next/router";
import { BounceLoader } from "react-spinners";
import { override } from "src/styles/loader";
import { useSessionWithRedirect } from "src/hooks/useSessionAndRedirect";

const Profile: React.FC = () => {
	const router = useRouter();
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
			<p>Profile info</p>
			<FriendsList />
		</>
	);
};

export default Profile;
