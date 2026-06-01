import Navbar from "./NavBar";
import Footer from "./Footer";
interface LayoutProps {
	children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
	return (
		<div className="w-full min-h-screen bg-gray-50">
			<Navbar />
			{children}
			<Footer />
		</div>
	);
};
export default Layout;
