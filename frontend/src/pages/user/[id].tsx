import { useRouter } from "next/router";

const UserProfile = () => {
    const router = useRouter();
    const { id } = router.query;

    return (
        <>
            <h1>User Profile: {id}</h1>
            {/* Fetch and display user data based on id */}
        </>
    );
};

export default UserProfile;
