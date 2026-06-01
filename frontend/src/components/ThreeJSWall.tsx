import React, { useEffect, useState, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

type Dot = {
	id: number;
	position: THREE.Vector3;
	dotPosition: "first" | "second" | "other";
};

type ScrollingWallProps = {
	direction: "up" | "down";
	isDesktop: boolean;
};

const DotsAndLines: React.FC<ScrollingWallProps> = ({
	direction,
	isDesktop,
}) => {
	const [dots, setDots] = useState<Dot[]>([]);
	const frameCount = useRef(0);

	useEffect(() => {
		const initialDots: Dot[] = [
			{ id: 0, position: new THREE.Vector3(0, 0, 0), dotPosition: "first" },
			{
				id: 1,
				position: new THREE.Vector3(isDesktop ? 5 : 2.5, 0.2, 0),
				dotPosition: "second",
			},
		];
		setDots(initialDots);
	}, [isDesktop]);
	const generateDot = (previousDot: Dot): Dot => {
		let position = previousDot.position.clone();
		if (
			previousDot.dotPosition === "first" ||
			previousDot.dotPosition === "second"
		) {
			position.x = isDesktop ? 5 : 2.5;
		} else if (Math.random() <= 0.5) {
			position.x = previousDot.position.x;
		}
		position.y += 0.2;
		return {
			id: previousDot.id + 1,
			position,
			dotPosition: previousDot.dotPosition === "first" ? "second" : "other",
		};
	};
	useFrame(() => {
		frameCount.current++;
		if (frameCount.current % 10 === 0) {
			setDots((prevDots) => {
				const newDots = prevDots.map((dot) => {
					const newPosition = dot.position.clone();
					newPosition.y += direction === "up" ? 0.1 : -0.1;
					return { ...dot, position: newPosition };
				});
				const lastDot = newDots[newDots.length - 1];
				newDots.push(generateDot(lastDot));
				return newDots;
			});
		}
	});

	return (
		<>
			{dots.map((dot, index) => {
				if (index < dots.length - 1) {
					const nextDot = dots[index + 1];
					const positions = new Float32Array([
						dot.position.x,
						dot.position.y,
						dot.position.z,
						nextDot.position.x,
						nextDot.position.y,
						nextDot.position.z,
					]);
					return (
						<group key={dot.id}>
							<line>
								<bufferGeometry attach="geometry">
									<bufferAttribute array={positions} count={2} itemSize={3} />
								</bufferGeometry>
								<lineBasicMaterial attach="material" color="black" />
							</line>
							<mesh position={dot.position}>
								<sphereGeometry args={[0.1, 16, 16]} />
								<meshStandardMaterial color="black" />
							</mesh>
						</group>
					);
				}
				return null;
			})}
		</>
	);
};

const ScrollingWall: React.FC<ScrollingWallProps> = ({
	direction,
	isDesktop,
}) => {
	return (
		<Canvas>
			<ambientLight />
			<pointLight position={[10, 10, 10]} />
			<DotsAndLines direction={direction} isDesktop={isDesktop} />
		</Canvas>
	);
};

export default ScrollingWall;
