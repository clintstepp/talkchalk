import FormGenerator from "../components/FormGenerator";
import { enrollSections } from "../formConfigs/enrollForm";
import { useEffect, useState } from "react";
import BounceLoader from "react-spinners/BounceLoader";
import { override } from "src/styles/loader";
import { useForm, FormProvider } from "react-hook-form";
import { FormValues } from "../types/FormTypes";
import { preprocessFormData } from "@/utils/preprocessInputs";
import { useSessionWithRedirect } from "src/hooks/useSessionAndRedirect";
import { enroll } from "src/api/authService";
import { ApiValues } from "src/types/ApiTypes";
import { ExtendedSession } from "src/types/ExtendedNextAuth";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

const Enroll: React.FC = () => {
	const [enrollError, setEnrollError] = useState<boolean>(false);
	const [loading, setLoading] = useState<boolean>(true);
	const [session, setSession] = useState<ExtendedSession>();
	const { update } = useSession();
	const router = useRouter();

	useSessionWithRedirect((session, loadPage) => {
		if (session) {
			setSession(session);
		}
		if (loadPage) {
			setLoading(false);
		}
	});

	const handleSubmit = async (
		values: FormValues,
		e: React.BaseSyntheticEvent
	) => {
		setLoading(true);
		setEnrollError(false);
		const processedData = preprocessFormData(
			values,
			e,
			enrollSections
		) as ApiValues;
		processedData.userId = session?.user.userId;
		try {
			await enroll(processedData).then((data) => {
				update({
					firstName: data.firstName,
					profilePictureURL: data.profilePictureURL,
					enrolled: true,
					boulderGradePreference: data.boulderGradePreference,
					sportGradePreference: data.sportGradePreference,
				}).then(() => {
					router.push("/home");
				});
			});
		} catch (e) {
			setEnrollError(true);
			setLoading(false);
		}
	};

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
		<FormGenerator<FormValues>
			formTitle="Enrollment Form"
			formSubTitle="Required fields are marked with a *"
			formSections={enrollSections}
			onSubmit={handleSubmit}
			error={enrollError}
			submitLabel="Enroll"
		/>
	);
};

export default Enroll;
