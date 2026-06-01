import FormGenerator from "../components/FormGenerator";
import { routeSections } from "../formConfigs/routeForm";
import { useEffect, useState } from "react";
import BounceLoader from "react-spinners/BounceLoader";
import { override } from "src/styles/loader";
import { FormValues } from "../types/FormTypes";
import { preprocessFormData } from "@/utils/preprocessInputs";
import { useSessionWithRedirect } from "src/hooks/useSessionAndRedirect";
import { RouteInsert, deleteUserRoute } from "src/api/geoServices";
import { ApiValues, Route } from "src/types/ApiTypes";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/alert";
import { ExtendedSession } from "src/types/ExtendedNextAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/card";
import { GetServerSideProps } from "next";
import { HomeProps } from "src/types/pageTypes";
import { getSession } from "next-auth/react";

import { getUserRoutes } from "src/api/routeService";
import UseStore, { UserStore } from "src/store";
import { AlertCircle, X } from "lucide-react";
import { AxiosError } from "axios";

export const getServerSideProps: GetServerSideProps = async (context) => {
	const session = (await getSession(context)) as ExtendedSession | null;
	const userId = session?.user?.userId;
	if (userId) {
		const response = await getUserRoutes({
			userId: String(userId),
			jwt: session?.jwt,
		});
		return {
			props: { routes: response?.data }, // Will be passed to the page component as props
		};
	} else {
		return { props: { routes: [] } };
	}
};

const Home: React.FC<HomeProps> = ({ routes }) => {
	const [userRoutes, setUserRoutes] = useState(routes);

	const [errorMessage, setErrorMessage] = useState<string>("");
	const [climbPost, setClimbPost] = useState<boolean>(false);
	const [loading, setLoading] = useState<boolean>(true);
	const [session, setSession] = useState<ExtendedSession>();
	const [deletingRoute, setDeletingRoute] = useState<number>(NaN);
	const gradeStore = UseStore((state) => state);
	const [relativeBoulderGrades, setRelativeBoulderGrades] =
		useState<string[]>();
	const [relativeSportGrades, setRelativeSportGrades] = useState<string[]>();
	useEffect(() => {
		if (gradeStore) {
			setRelativeBoulderGrades(
				gradeStore.relativeBoulderGrades[gradeStore.activeBoulderOption]
			);
			setRelativeSportGrades(
				gradeStore.relativeSportGrades[gradeStore.activeSportOption]
			);
		}
	}, [gradeStore]);

	useEffect(() => {
		if (errorMessage) {
			setTimeout(() => {
				setErrorMessage("");
			}, 5000);
		}
	}, [errorMessage]);

	useSessionWithRedirect((session, loadPage) => {
		if (session) {
			setSession(session);
		}
		if (loadPage) {
			setLoading(false);
		}
	});
	const handleDeleteRoute = async (routeId: number) => {
		if (session?.user.userId) {
			if (
				await deleteUserRoute({
					userId: session?.user.userId,
					routeId,
					jwt: session?.jwt,
				})
			) {
				const updatedRoutes = await getUserRoutes({
					userId: String(session?.user.userId),
					jwt: session?.jwt,
				});
				// Update the local state
				setUserRoutes(updatedRoutes.data);
			} else {
				console.log("delete failed");
			}
		} else {
			console.error("no user id,", session?.user);
		}
		setDeletingRoute(NaN);
	};
	const insertRoute = async (
		values: FormValues,
		e: React.BaseSyntheticEvent
	) => {
		setLoading(true);
		setErrorMessage("");
		const processedData = preprocessFormData(
			values,
			e,
			routeSections
		) as ApiValues;

		processedData.userId = session?.user.userId;
		try {
			await RouteInsert(processedData, session?.jwt).then((response) => {
				if (!response) {
					setErrorMessage(
						"Failed to add the route to your profile, please reload the page and try again."
					);
				}
				setLoading(false);
			});
			const updatedRoutes = await getUserRoutes({
				userId: String(session?.user.userId),
				jwt: session?.jwt,
			});

			setUserRoutes(updatedRoutes.data);
		} catch (e) {
			const error: AxiosError = e as AxiosError;
			setErrorMessage(error.message);
			setLoading(false);
		}
	};

	return (
		<>
			{errorMessage && (
				<Alert
					variant="destructive"
					className="lg:w-[500px] w-[300px] mx-auto mt-10 bg-slate-50"
				>
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>Error</AlertTitle>
					<AlertDescription>{errorMessage}</AlertDescription>
					<X
						onClick={() => {
							setErrorMessage("");
						}}
						className="w-5 h-5 cursor-pointer transition duration-200 rounded lg:ml-[440px] ml-[240px]"
					></X>
				</Alert>
			)}
			{loading ? (
				<BounceLoader
					className="m-auto"
					color={"black"}
					loading={loading}
					cssOverride={override}
					aria-label="Loading Spinner"
					data-testid="loader"
				/>
			) : climbPost ? (
				<FormGenerator<FormValues>
					formSections={routeSections}
					onSubmit={insertRoute}
					submitLabel="Submit"
					allowClose={true}
					onClose={() => {
						setClimbPost(false);
					}}
				/>
			) : (
				<div className="flex flex-col items-center cursor-pointer mt-5">
					<Card
						className={"w-[200px] my-5 hover:bg-white-400 hover:shadow-lg"}
						onClick={() => {
							setClimbPost(true);
						}}
					>
						<CardHeader className="pb-0">
							<CardTitle className="text-base text-slate-700 text-center mb-5">
								Log a new Climb
							</CardTitle>
						</CardHeader>
					</Card>
				</div>
			)}
			<div className="flex flex-col items-center pb-64">
				{userRoutes.map((route: Route) => {
					return (
						<Card
							key={route.routeId}
							className={
								"lg:w-[600px] w-80 my-5 hover:bg-white-400 hover:shadow-lg min-h-[100px]"
							}
						>
							{deletingRoute == route.routeId ? (
								<BounceLoader
									key={route.routeId}
									className="mx-auto my-5"
									color={"black"}
									loading={true}
									aria-label="Loading Spinner"
									data-testid="loader"
								/>
							) : (
								<CardHeader className="pb-0">
									<div className="flex flex-row relative">
										<CardTitle className="text-slate-700 text-center mb-5 mx-auto">
											<div className="mb-2">"{route.routeName}"</div>
											<div className="text-base">
												{route.timestamp
													? new Date(route.timestamp).toLocaleDateString()
													: ""}
											</div>
										</CardTitle>
										<AlertDialog>
											<AlertDialogTrigger asChild>
												<X className="absolute right-0 text-slate-700 w-5 h-5 cursor-pointer hover:bg-[#444444] hover:text-white transition duration-200 rounded"></X>
											</AlertDialogTrigger>
											<AlertDialogContent>
												<AlertDialogHeader>
													<AlertDialogTitle>
														Are you absolutely sure?
													</AlertDialogTitle>
													<AlertDialogDescription>
														This action will permanently delete this route from
														your profile.
													</AlertDialogDescription>
												</AlertDialogHeader>
												<AlertDialogFooter>
													<AlertDialogCancel>Cancel</AlertDialogCancel>
													<AlertDialogAction
														onClick={() => {
															setDeletingRoute(route.routeId);
															handleDeleteRoute(route.routeId);
														}}
													>
														Continue
													</AlertDialogAction>
												</AlertDialogFooter>
											</AlertDialogContent>
										</AlertDialog>
									</div>
									<CardContent className="flex flex-col justify-between text-center text-slate-700">
										<div className="flex lg:flex-row flex-col justify-between w-full items-stretch">
											<div className="flex flex-col mt-4 lg:my-0 lg:w-1/3 rounded-lg border bg-card text-card-foreground shadow-sm w-100 pt-2 pb-5 mx-2">
												<div className="text-center font-bold flex-shrink-0">
													Area:
												</div>
												<div className="flex-grow flex items-center">
													<div className="mt-2 text-center break-words w-full">
														{route.area}
													</div>
												</div>
											</div>
											<div className="flex flex-col mt-4 lg:my-0 lg:w-1/3 rounded-lg border bg-card text-card-foreground shadow-sm w-100 pt-2 pb-5 mx-2">
												<div className="text-center font-bold flex-shrink-0">
													Type:
												</div>
												<div className="flex-grow flex items-center">
													<div className="mt-2 text-center break-words w-full">
														{route.boulder
															? "Boulder"
															: route.trad
															? "Trad"
															: route.sport
															? "Sport"
															: route.topRope
															? "Top Rope"
															: "N/A"}
													</div>
												</div>
											</div>
											<div className="flex flex-col mt-4 lg:my-0 lg:w-1/3 rounded-lg border bg-card text-card-foreground shadow-sm w-100 pt-2 pb-5 mx-2">
												<div className="text-center font-bold flex-shrink-0">
													Grade:
												</div>
												<div className="mt-2 flex-grow flex items-center">
													<div className="text-center break-words w-full">
														{route.boulder
															? relativeBoulderGrades
																? relativeBoulderGrades[route.grade]
																: ""
															: relativeSportGrades
															? relativeSportGrades[route.grade]
															: ""}
													</div>
												</div>
											</div>
										</div>
										{route.description && (
											<div className="rounded-lg border bg-card text-card-foreground shadow-sm w-100 mt-4 pt-2 font-bold pb-5 mx-2">
												Description:
												<div className="w-100 font-normal mt-2">
													{route.description || ""}
												</div>
											</div>
										)}
									</CardContent>
								</CardHeader>
							)}
						</Card>
					);
				})}
			</div>
		</>
	);
};

export default Home;
