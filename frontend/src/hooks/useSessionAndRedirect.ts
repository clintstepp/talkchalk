import { useEffect } from "react";
import { useRouter } from "next/router";
import { useSession as nextAuthUseSession } from "next-auth/react";
import { ExtendedSession } from "src/types/ExtendedNextAuth";

export function useSessionWithRedirect(
	sessionCallback?: (session: ExtendedSession | null, loadPage: boolean) => void
) {
	const { data: session, status } = useExtendedSession();
	const router = useRouter();

	useEffect(() => {
		let loadPage = false;
		if (status === "authenticated") {
			// user is authenticated but may not be fully enrolled
			if (!session?.user.enrolled) {
				// Redirect to enroll page if they are not enrolled and not on root/enroll page
				if (!["/", "/enroll"].includes(router.pathname)) {
					router.push("/enroll");
				} else {
					loadPage = true;
				}
			} else {
				// user is authenticated and enrolled, redirect from enroll/signup/singin page and redirect root to home.
				if (["/", "/signin", "/signup", "/enroll"].includes(router.pathname)) {
					router.push("/home");
				} else {
					loadPage = true;
				}
			}
		} else if (status === "unauthenticated") {
			// non-signed in user, only allow root, /signup, /signin
			if (router.pathname === "/home") {
				// if they click home in nav, go to root
				router.push("/");
			} else if (!["/", "/signup", "/signin"].includes(router.pathname)) {
				// anywhere other than signin, signup or root, redirect
				router.push("/signin");
			} else {
				loadPage = true;
			}
		}
		sessionCallback?.(session, loadPage);
	}, [status, session]);

	return { session, status };
}

export function useExtendedSession() {
	const session = nextAuthUseSession();

	return {
		...session,
		data: session.data as ExtendedSession | null,
		status: session.status as "loading" | "authenticated" | "unauthenticated",
	};
}
