import { Menu } from "lucide-react";
import { Button } from "@/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuTrigger,
	DropdownMenuItem,
} from "@/components/dropdown-menu";
import router from "next/router";
import { signOut, useSession } from "next-auth/react";

export function HamburgerMenu() {
	const { data: session } = useSession();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild className="mr-3">
				<Button variant="outline">
					<Menu className="h-6 w-6" />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="w-56">
				<DropdownMenuItem onClick={() => router.push("/home")}>
					<p className="mx-auto my-3 text-2xl">Home</p>
				</DropdownMenuItem>
				<DropdownMenuItem onClick={() => router.push("/profile")}>
					<p className="mx-auto my-3 text-2xl">Profile</p>
				</DropdownMenuItem>
				<DropdownMenuItem onClick={() => router.push("/explore")}>
					<p className="mx-auto my-3 text-2xl">Explore</p>
				</DropdownMenuItem>
				<DropdownMenuItem onClick={() => router.push("/connect")}>
					<p className="mx-auto my-3 text-2xl">Connect</p>
				</DropdownMenuItem>
				{session?.user ? (
					<DropdownMenuItem
						onClick={() =>
							signOut({
								callbackUrl: `/`,
							})
						}
					>
						<p className="mx-auto my-3 text-2xl">Log out</p>
					</DropdownMenuItem>
				) : (
					<>
						<DropdownMenuItem onClick={() => router.push("/signin")}>
							<p className="mx-auto my-3 text-2xl">Log in</p>
						</DropdownMenuItem>
						<DropdownMenuItem onClick={() => router.push("/signup")}>
							<p className="mx-auto my-3 text-2xl">Sign Up</p>
						</DropdownMenuItem>
					</>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
