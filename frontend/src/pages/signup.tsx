import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AlertCircle, Fingerprint, Github, UserCircle2 } from "lucide-react";
import { Button } from "@/components/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/alert";
import { Separator } from "@/components/separator";
import { register } from "../api/authService";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/card";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/form";
import { Input } from "@/components/input";
import { useRouter } from "next/router";
import { CSSProperties, useEffect, useRef, useState } from "react";
import axios, { AxiosError } from "axios";
import {
	ClientSafeProvider,
	getProviders,
	getSession,
	signIn,
} from "next-auth/react";
import { GetServerSidePropsContext } from "next";
import { Skeleton } from "@/components/skeleton";
import BounceLoader from "react-spinners/BounceLoader";
import { useSessionWithRedirect } from "src/hooks/useSessionAndRedirect";
import { ExtendedSession } from "src/types/ExtendedNextAuth";

type FormValues = {
	email: string;
	password: string;
	confirmPassword: string;
};

const override: CSSProperties = {
	display: "block",
	margin: "20rem auto",
	borderColor: "black",
	width: "100px",
	height: "100px",
};

const formSchema = z
	.object({
		email: z.string().email(),
		password: z.string().min(8),
		confirmPassword: z.string().min(8),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords don't match",
		path: ["confirmPassword"], // path of error
	});

export default function SignUp({
	providers,
}: {
	providers: ClientSafeProvider[];
}) {
	const router = useRouter();

	const [errorMessage, setErrorMessage] = useState<string>();
	const [signUpError, setSignUpError] = useState<boolean>(false);
	const [formStatus, setFormStatus] = useState<
		"idle" | "submitting" | "submitted"
	>("idle");
	const [loading, setLoading] = useState<boolean>(true);

	const previousFormValues = useRef<FormValues | null>(null);

	const form = useForm({
		resolver: zodResolver(formSchema),
		defaultValues: {
			email: "",
			password: "",
			confirmPassword: "",
		},
	});

	const { watch } = form;
	const watchAllFields = watch();

	useSessionWithRedirect((session, loadPage) => {
		if (loadPage) {
			setLoading(false);
		}
	});

	useEffect(() => {
		const currentFormValues = form.getValues();
		if (
			formStatus === "idle" &&
			signUpError &&
			JSON.stringify(previousFormValues.current) !==
				JSON.stringify(currentFormValues)
		) {
			setSignUpError(false);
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
		setSignUpError(false);

		if (values.password !== values.confirmPassword) {
			setSignUpError(true);
			setLoading(false);
			return;
		}

		try {
			const response = await register({
				email: values.email,
				password: values.password,
				authType: "password",
			});
			if (response) {
				// Sign the user in after registration
				const signInResponse = await signIn("credentials", {
					email: values.email,
					password: values.password,
					callbackUrl: `${window.location.origin}/enroll`,
					redirect: false,
				});
				if (!signInResponse || !signInResponse.ok) {
					setSignUpError(true);
				} else {
					router.push(`${window.location.origin}/enroll`);
				}
			} else {
				setSignUpError(true);
				setLoading(false);
			}
		} catch (err: any | AxiosError) {
			if (axios.isAxiosError(err)) {
				if (err?.response?.data.detail == "Email already exists") {
					setErrorMessage(
						"We're sorry. This account email already exists. Please try a different email address to register, or login to your existing account."
					);
					setLoading(false);
				} else {
					setErrorMessage(err?.response?.data.detail);
				}
			}
			setSignUpError(true);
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
			setSignUpError(true);
			setLoading(false);
		} else {
			const session = (await getSession()) as ExtendedSession;
			// If the sign-in attempt was successful, redirect the user manually
			if (session?.user?.enrolled) {
				router.push(`${window.location.origin}/home`);
			} else {
				router.push(`${window.location.origin}/enroll`);
			}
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
		<div className="flex flex-col items-center justify-top min-h-screen py-2 mx-auto">
			<h3 className="mt-12 mb-6 text-2xl min-w-full font-bold text-center text-slate-700">
				Welcome! Choose how to create a new account.
			</h3>
			<Card className="w-80">
				<CardHeader className="pb-0">
					<CardTitle className="text-slate-700 text-center">
						Sign up with a Provider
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
									onClick={() => submitProvider(provider.id)}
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
						Sign up with Credentials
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
									<FormItem className="w-64">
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
							<FormField
								control={form.control}
								name="confirmPassword"
								render={({ field }) => (
									<FormItem className="w-64 mb-24">
										<FormLabel>Confirm Password</FormLabel>
										<FormControl>
											<Input
												placeholder="Confirm Password"
												type="password"
												{...field}
											/>
										</FormControl>
										<FormMessage>
											{form.formState.errors?.confirmPassword?.message || " "}
										</FormMessage>
									</FormItem>
								)}
							/>
							<Button
								variant="outline"
								type="submit"
								className="px-4 py-2 font-bold text-black rounded"
							>
								Sign Up
							</Button>
							{signUpError && (
								<Alert>
									<AlertCircle className="h-5 w-5" />
									<AlertTitle>Error</AlertTitle>
									<AlertDescription>
										{errorMessage
											? errorMessage
											: "There was a problem creating your account."}
									</AlertDescription>
								</Alert>
							)}
						</form>
					</Form>
				</CardContent>
			</Card>
			<p>
				Already have an account?{" "}
				<Button
					variant="link"
					className="mt-2 ml-0 pl-0 underline text-blue-700 text-base hover:text-blue-500"
					onClick={() => {
						router.push(`${window.location.origin}/signin`);
					}}
				>
					Log in here.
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
