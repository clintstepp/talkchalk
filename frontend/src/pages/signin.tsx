import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AlertCircle, Github, Fingerprint, UserCircle2 } from "lucide-react";
import { Button } from "@/components/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/alert";

import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/card";
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/form";
import { Input } from "@/components/input";
import { getProviders, getSession, signIn } from "next-auth/react";
import { ClientSafeProvider } from "next-auth/react/types";
import { GetServerSidePropsContext } from "next";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { Separator } from "@/components/separator";
import BounceLoader from "react-spinners/BounceLoader";
import { override } from "src/styles/loader";
import { useSessionWithRedirect } from "src/hooks/useSessionAndRedirect";
import { ExtendedSession } from "src/types/ExtendedNextAuth";
import UseStore, { UserStore } from "src/store";

type FormValues = {
	email: string;
	password: string;
};

const formSchema = z.object({
	email: z.string().email(),
	password: z.string().min(8),
});

export default function SignIn({
	providers,
}: {
	providers: ClientSafeProvider[];
}) {
	const router = useRouter();

	const [signInError, setSignInError] = useState<boolean>(false);
	const [formStatus, setFormStatus] = useState<
		"idle" | "submitting" | "submitted"
	>("idle");
	const [loading, setLoading] = useState<boolean>(true);
	const previousFormValues = useRef<FormValues | null>(null);
	const setUser = UserStore((state) => state.setUser);
	const setActiveBoulderOption = UseStore(
		(state) => state.setActiveBoulderOption
	);
	const setActiveSportOption = UseStore((state) => state.setActiveSportOption);

	const { session, status } = useSessionWithRedirect((session, loadPage) => {
		if (loadPage) {
			setLoading(false);
		}
	});

	useEffect(() => {
		if (router.query.error) {
			setSignInError(true);
		}
	}, [router.query]);

	const form = useForm({
		resolver: zodResolver(formSchema),
		defaultValues: {
			email: "",
			password: "",
		},
	});

	const { watch } = form;
	const watchAllFields = watch();

	useEffect(() => {
		const currentFormValues = form.getValues();
		if (
			formStatus === "idle" &&
			signInError &&
			JSON.stringify(previousFormValues.current) !==
				JSON.stringify(currentFormValues)
		) {
			setSignInError(false);
		}
		previousFormValues.current = currentFormValues;
	}, [watchAllFields, formStatus]);

	useEffect(() => {
		if (formStatus === "submitted") {
			setFormStatus("idle");
		}
	}, [formStatus]);

	const onSubmit = async (values: FormValues) => {
		setLoading(true);
		setFormStatus("submitting");
		setSignInError(false);

		try {
			const response = await signIn("credentials", {
				email: values.email,
				password: values.password,
				redirect: false,
			});
			if (!response || !response.ok) {
				setSignInError(true);
				setLoading(false);
			} else {
				const session = (await getSession()) as ExtendedSession;
				// If the sign-in attempt was successful, redirect the user manually
				setUser(session?.user);
				setActiveBoulderOption(session?.user?.boulderGradePreference);
				setActiveSportOption(session?.user?.sportGradePreference);
				if (session?.user.enrolled) {
					router.push(`${window.location.origin}/home`);
				} else {
					router.push(`${window.location.origin}/enroll`);
				}
			}
		} catch (err) {
			console.log(err);
			setSignInError(true);
			setLoading(false);
		} finally {
			setFormStatus("submitted");
		}
	};

	const submitProvider = async (providerId: string) => {
		setLoading(true);
		const response = await signIn(providerId, {
			redirect: false,
		});
		if (!response || !response.ok) {
			setSignInError(true);
			setLoading(false);
		} else {
			const session = (await getSession()) as ExtendedSession;
			setUser(session?.user);
			setActiveBoulderOption(session?.user?.boulderGradePreference);
			setActiveSportOption(session?.user?.sportGradePreference);
			// If the sign-in attempt was successful, redirect the user manually
			if (session?.user.enrolled) {
				router.push(`${window.location.origin}/home`);
			} else {
				router.push(`${window.location.origin}/enroll`);
			}
		}
	};

	return loading ? (
		<BounceLoader
			className="mx-auto mt-[300px]"
			color={"black"}
			loading={loading}
			cssOverride={override}
			aria-label="Loading Spinner"
			data-testid="loader"
		/>
	) : (
		<div className="flex flex-col items-center justify-top min-h-screen py-2 mx-auto">
			<h3 className=" mt-12 mb-6 text-2xl font-bold text-center text-slate-700">
				Welcome back! Please log in to your account.
			</h3>
			<Card className="w-80">
				<CardHeader className="pb-0">
					<CardTitle className="text-slate-700 text-center">
						Log in with a Provider
					</CardTitle>
				</CardHeader>
				<Separator className="w-6/10 mx-4 my-4"></Separator>
				<CardContent className="flex flex-col items-center p-0">
					{Object.values(providers)
						.filter((provider) => provider.id !== "credentials")
						.map((provider) => (
							<div key={provider.name} className="mb-6">
								<Button
									variant="outline"
									className="px-4 py-2 font-bold text-black rounded"
									onClick={() => {
										submitProvider(provider.id);
									}}
								>
									{provider.name === "Google" ? (
										<UserCircle2 className="mr-2 h-4 w-4" />
									) : provider.name === "GitHub" ? (
										<Github className="mr-2 h-4 w-4" />
									) : (
										<Fingerprint className="mr-2 h-4 w-4" />
									)}
									{provider.name}
								</Button>
							</div>
						))}
				</CardContent>
			</Card>
			<div className="my-4 text-center">or</div>
			<Card className="w-80">
				<CardHeader className="pb-0">
					<CardTitle className="text-slate-700 text-center">
						Log in with Credentials
					</CardTitle>
				</CardHeader>
				<Separator className="w-6/10 mx-4 my-4"></Separator>
				<CardContent>
					<Form {...form}>
						<form
							onSubmit={form.handleSubmit(onSubmit)}
							className="space-y-5 flex flex-col items-center"
						>
							<FormField
								control={form.control}
								name="email"
								render={({ field }) => (
									<FormItem className="w-64">
										<FormLabel className="self-center">Email</FormLabel>
										<FormControl>
											<Input placeholder="Email" type="email" {...field} />
										</FormControl>
										<FormMessage>
											{form.formState.errors.email?.message || " "}
										</FormMessage>
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="password"
								render={({ field }) => (
									<FormItem className="w-64 mb-24">
										<FormLabel>Password</FormLabel>
										<FormControl>
											<Input
												placeholder="Password"
												type="password"
												{...field}
											/>
										</FormControl>
										<FormMessage>
											{form.formState.errors.password?.message || " "}
										</FormMessage>
									</FormItem>
								)}
							/>
							<Button
								variant="outline"
								type="submit"
								className="px-4 py-2 font-bold text-black rounded"
							>
								Log in
							</Button>
							{signInError && (
								<Alert>
									<AlertCircle className="h-5 w-5" />
									<AlertTitle>Error</AlertTitle>
									<AlertDescription>
										Incorrect email or password
									</AlertDescription>
								</Alert>
							)}
						</form>
					</Form>
				</CardContent>
			</Card>
			<p>
				Dont have an account?{" "}
				<Button
					variant="link"
					className="mt-2 ml-0 pl-0 underline text-blue-700 text-base hover:text-blue-500"
					onClick={() => {
						router.push(`${window.location.origin}/signup`);
					}}
				>
					Sign up here.
				</Button>
			</p>
		</div>
	);
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
	return {
		props: {
			providers: await getProviders(),
		},
	};
}
