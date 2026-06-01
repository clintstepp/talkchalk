import { Card } from "@/components/card";
import { Button } from "@/components/button";
import { ArrowLeft, ArrowRight, MapPin, Mountain, Users2 } from "lucide-react";
import router from "next/router";

const LandingPage: React.FC = () => {
	return (
		<>
			<h1 className="text-center my-10 text-6xl font-verdana font-bold tracking-tighter">
				Talk Chalk
			</h1>
			<Card className="mx-auto my-10 w-[300px] min-w-[300px] sm:w-[40%] max-w-[500px]  p-5 text-center p-5 flex flex-col items-center transition-all duration-200 ease-in-out hover:bg-white-400 hover:shadow-lg">
				<h2 className="text-xl">
					The All-in-One Climbing Social Media.
					<br /> Share. Discuss. Meet. Explore. Review. Climb on.
				</h2>
			</Card>
			<Button
				variant="outline"
				className="mx-auto block md:w-72"
				onClick={() => {
					router.push("/signup");
				}}
			>
				<ArrowRight className="inline animate-[pulse_3s_ease-in-out_infinite] 10s mr-5" />
				Sign up
				<ArrowLeft className="inline animate-[pulse_3s_ease-in-out_infinite] ml-5" />
			</Button>
			<div className="mt-[50px] flex flex-col lg:flex-row justify-center items-center space-y-2 lg:space-y-0 lg:space-x-2">
				<Card className="z-10 w-60 h-80 p-5 text-center flex flex-col items-center transition-all duration-200 ease-in-out hover:bg-white-400 hover:shadow-lg">
					<Mountain className="w-12 h-12" />
					<h3 className="text-lg font-bold mt-4">Log and Share</h3>
					<p className="mt-4">
						Easily track your outdoor climbs using the open-source climbing
						database provided by OpenBeta. Share them with friends, by location,
						or keep them private just for you.
					</p>
				</Card>
				<Card className="z-10 w-60 bg-opacity-0 h-80 p-5 text-center flex flex-col items-center transition-all duration-200 ease-in-out hover:bg-white-400 hover:shadow-lg">
					<MapPin className="w-12 h-12" />
					<h3 className="text-lg font-bold mt-4">Browse and Explore</h3>
					<p className="mt-4">
						Scroll a curated feed of publicly posted climbs based on locations
						you've been and people you know. Follow pro climbers, coaches,
						routesetters, and everyone in between.
					</p>
				</Card>
				<Card className="z-10 w-60 h-80 p-5 text-center flex flex-col items-center transition-all duration-200 ease-in-out hover:bg-white-400 hover:shadow-lg">
					<Users2 className="w-12 h-12" />
					<h3 className="text-lg font-bold mt-4">Connect and Converse</h3>
					<p className="mt-4">
						Match with and meet new friends in the climbing community. Search
						for other public climbers based on locations visited, experience
						level, climbing style, and much more.
					</p>
				</Card>
			</div>
		</>
	);
};

export default LandingPage;
