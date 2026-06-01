import { ChangeEvent, FC } from "react";

interface InputProps {
	value: string;
	onChange: (e: ChangeEvent<HTMLInputElement>) => void;
	placeholder?: string;
}

const Input: FC<InputProps> = ({ value, onChange, placeholder }) => (
	<input
		type="text"
		value={value}
		onChange={onChange}
		placeholder={placeholder}
	/>
);
export default Input;
