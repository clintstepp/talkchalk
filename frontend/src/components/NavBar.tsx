import { signOut } from "next-auth/react";
import router from "next/router";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/button";
import { HamburgerMenu } from "./HamburgerMenu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/avatar";
import { UserCircle2 } from "lucide-react";
import { useSessionWithRedirect } from "src/hooks/useSessionAndRedirect";

const NavBar: React.FC = () => {
	const { session, status } = useSessionWithRedirect((session) => {
		setProfilePictureURL(session?.user.profilePictureURL);
	});
	const [isMobile, setIsMobile] = useState(false);
	const [loading, setIsLoading] = useState(true);
	const [profilePictureURL, setProfilePictureURL] = useState<string>();

	useEffect(() => {
		// Set isMobile state based on window width
		const handleResize = () => {
			setIsMobile(window.innerWidth <= 768);
		};

		// Attach event listener
		window.addEventListener("resize", handleResize);

		// Call handler right away so state gets updated with initial window size
		handleResize();

		// Remove event listener on cleanup
		return () => window.removeEventListener("resize", handleResize);
	}, []); // Empty array ensures effect is only run on mount and unmount

	useEffect(() => {
		if (status !== "loading") {
			setIsLoading(false);
		}
	}, [status]);

	return loading ? (
		<></>
	) : (
		<nav className="z-50 bg-white shadow p-4 flex justify-between items-center sticky top-0">
			<div className="flex items-center space=x-4 w-full">
				{isMobile && <HamburgerMenu></HamburgerMenu>}
				<Button
					className="text-3xl font-semibold text-gray-600 font-verdana font-bold tracking-tighter mx-0 px-2"
					variant="ghost"
					onClick={() => {
						router.push("/");
					}}
				>
					TC
				</Button>
				{isMobile && (
					<Avatar
						className="cursor-pointer ml-auto"
						onClick={() => {
							router.push("/profile");
						}}
					>
						<AvatarImage src={profilePictureURL} />
						<AvatarFallback className="bg-gray-600">
							<UserCircle2 color="white" />
						</AvatarFallback>
					</Avatar>
				)}
				{!isMobile && (
					<div className="space-x-4">
						<Button
							className="text-gray-600 hover:text-gray-900 text-md md:text-lg mx-2 px-2"
							variant="ghost"
							onClick={() => {
								router.push("/home");
							}}
						>
							Home
						</Button>
						<Button
							className="text-gray-600 hover:text-gray-900 text-md md:text-lg mx-2 px-2"
							variant="ghost"
							onClick={() => {
								router.push("/explore");
							}}
						>
							Explore
						</Button>
						<Button
							className="text-gray-600 hover:text-gray-900 text-md md:text-lg mx-2 px-2"
							variant="ghost"
							onClick={() => {
								router.push("/profile");
							}}
						>
							Profile
						</Button>
					</div>
				)}
			</div>
			{!isMobile &&
				(session?.user ? (
					<>
						<div className="flex flex-row">
							<Avatar
								className="cursor-pointer"
								onClick={() => {
									router.push("/profile");
								}}
							>
								<AvatarImage src={profilePictureURL} />
								<AvatarFallback className="bg-gray-600">
									<UserCircle2 color="white" />
								</AvatarFallback>
							</Avatar>
							<Button
								className="text-gray-600 hover:text-gray-900 text-md md:text-lg mx-2 px-2 w-20"
								variant="ghost"
								onClick={() => {
									signOut({
										callbackUrl: `/`,
									});
								}}
							>
								Log out
							</Button>
						</div>
					</>
				) : (
					<div className="flex flex-row">
						<Button
							className="text-gray-600 w-[80px] hover:text-gray-900 text-md md:text-lg mx-2 px-2"
							variant="ghost"
							onClick={() => {
								router.push("/signin");
							}}
						>
							Log in
						</Button>
						<p className="mx-1 my-auto text-gray-600">|</p>
						<Button
							className="text-gray-600 w-[80px] hover:text-gray-900 text-md md:text-lg mx-2 px-2"
							variant="ghost"
							onClick={() => {
								router.push("/signup");
							}}
						>
							Sign up
						</Button>
					</div>
				))}
		</nav>
	);
};

export default NavBar;
