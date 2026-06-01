import React, { useEffect, useState, useMemo, useRef } from "react";

type Dot = {
	id: number;
	xPosition: number;
	yPosition: number;
	dotPosition: "first" | "second" | "other";
};

type DotsProps = {
	leftOrRight: "left" | "right";
	isDesktop: boolean;
	goUpOrDown: "up" | "down";
};

const ScrollingWall: React.FC<DotsProps> = ({
	leftOrRight,
	isDesktop,
	goUpOrDown,
}) => {
	const currentIsDesktop = useRef(isDesktop);
	const generateDot = (previousDot: Dot | null): Dot => {
		let xPosition: number;
		if (previousDot) {
			if (previousDot.dotPosition == "first") {
				// If it's the second dot, form the plateau
				xPosition = currentIsDesktop.current ? 5 : 2.5;
			} else if (previousDot.dotPosition == "second") {
				xPosition = currentIsDesktop.current ? 5 : 2.5;
				// If it's the third dot, form the top cliff for aesthetics
			} else {
				// 50% chance to remain at the same xPosition as the previous dot for aesthetics
				if (Math.random() <= 0.5) {
					xPosition = previousDot.xPosition;
				} else {
					const offset = currentIsDesktop.current ? 0.8 : 0.5;
					let min = previousDot.xPosition - offset;
					let max = previousDot.xPosition + offset;

					// constrain allowed valus to 0.5-5 for large viewport and 0.5-2.5 otherwise
					min = Math.max(min, 0.5);
					max = Math.min(max, currentIsDesktop.current ? 5 : 2.5);

					// Generate new xPosition within the adjusted range
					xPosition = min + Math.random() * (max - min);
				}
			}
		} else {
			// If it's the first dot, set it to the edge of screen
			xPosition = 0;
		}

		return {
			id: previousDot ? previousDot?.id + 1 : 0,
			xPosition,
			yPosition: goUpOrDown == "up" ? -1 : 101,
			dotPosition: previousDot?.dotPosition == "first" ? "second" : "other",
		};
	};

	function initializeDots() {
		return [
			generateDot(null),
			generateDot({
				id: 0,
				xPosition: 0,
				yPosition: goUpOrDown == "up" ? -1 : 101,
				dotPosition: "first",
			}),
		];
	}
	const [dots, setDots] = useState<Dot[]>(() => initializeDots());

	useEffect(() => {
		// if the components ref is out of date with prop from parent
		if (currentIsDesktop.current !== isDesktop) {
			// update component ref so new dots being created in new range
			currentIsDesktop.current = isDesktop;

			// update the current dots in the array and resize them accordingly
			setDots((dots) =>
				dots.map((dot) => ({
					...dot,
					xPosition: isDesktop ? dot.xPosition * 2 : dot.xPosition / 2,
				}))
			);
		}
	}, [isDesktop]);

	useEffect(() => {
		const animate = () => {
			setDots((dots) => {
				const updatedDots = dots.reduce((acc: Dot[], dot) => {
					// Filter out the dots that have moved off the top edge
					if (
						(goUpOrDown == "up" && dot.yPosition < 101) ||
						(goUpOrDown == "down" && dot.yPosition > -1)
					) {
						// Move the remaining dots upwards
						const updatedDot = {
							...dot,
							yPosition:
								goUpOrDown == "up"
									? dot.yPosition + 0.15
									: dot.yPosition - 0.15, // adjust for animation speed
						};
						acc.push(updatedDot);
					}
					return acc;
				}, []);

				// Add a new dot at the bottom once most recent dot is in view
				if (
					(goUpOrDown == "up" &&
						updatedDots[updatedDots.length - 1].yPosition >= 0) ||
					(goUpOrDown == "down" &&
						updatedDots[updatedDots.length - 1].yPosition <= 100)
				) {
					const newDot = generateDot(updatedDots[updatedDots.length - 1]);
					updatedDots.push(newDot);
				}

				return updatedDots;
			});
			requestAnimationFrame(animate);
		};

		animate();
	}, []);

	const lines = useMemo(() => {
		return dots.map((dot, index) => {
			if (index !== dots.length - 1) {
				return (
					<line
						key={dot.id}
						x1={`${dot.xPosition * 10}%`}
						y1={`${dot.yPosition}%`}
						x2={`${dots[index + 1].xPosition * 10}%`}
						y2={`${dots[index + 1].yPosition}%`}
						stroke="black"
					/>
				);
			} else {
				return null;
			}
		});
	}, [dots]);

	return (
		<div
			className={` pointer-events-none z-0 h-100vh fixed ${
				leftOrRight === "left" ? "left-0" : "right-0"
			}`}
		>
			<svg
				style={{
					height: "calc(100vh - 64px)",
					width: "100%",
					transform: leftOrRight === "right" ? "scale(-1,1)" : "",
				}}
			>
				{lines}
			</svg>
		</div>
	);
};

export default ScrollingWall;
