import { SessionProvider } from "next-auth/react";
import { AppProps } from "next/app";
import "../styles/globals.css";
import { ApolloProvider } from "@apollo/client";
import { graphqlClient } from "src/api/OpenBetaClient";
import { useEffect, useState } from "react";
import ScrollingWall from "src/components/ScrollingWall";
import Layout from "src/components/Layout";

export default function App({
	Component,
	pageProps: { session, ...pageProps },
}: AppProps) {
	const [isDesktop, setIsDesktop] = useState<boolean>();

	useEffect(() => {
		if (window.innerWidth >= 1024) {
			setIsDesktop(true);
		} else {
			setIsDesktop(false);
		}
	}, []);
	useEffect(() => {
		const handleResize = () => {
			const currentWidth = window.innerWidth;
			if (isDesktop && currentWidth < 1024) {
				setIsDesktop(false);
			} else if (!isDesktop && currentWidth >= 1024) {
				setIsDesktop(true);
			}
		};
		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, [isDesktop]);

	return (
		<SessionProvider session={session}>
			<ApolloProvider client={graphqlClient}>
				{isDesktop !== undefined && (
					<div className="pt-[72px] absolute">
						<ScrollingWall
							leftOrRight="left"
							goUpOrDown={"up"}
							isDesktop={isDesktop}
						></ScrollingWall>
						<ScrollingWall
							leftOrRight="right"
							goUpOrDown={"up"}
							isDesktop={isDesktop}
						></ScrollingWall>
					</div>
				)}
				<Layout>
					<Component {...pageProps}></Component>
				</Layout>
			</ApolloProvider>
		</SessionProvider>
	);
}
