import SubmittedClaims from "./SubmittedClaims";
import UnsubmittedClaims from "./UnsubmittedClaims";
import { useState } from "react";

function Manager({ userData, colourMode, navPage, setNavPage }) {
    const [claimIdForEdit, setClaimIdForEdit] = useState(null);
    console.log("Manager component is rendering with navPage:", navPage);

    return (
        <>
            {navPage === 0 ? (
                <SubmittedClaims ids={[userData.id]} colourMode={colourMode} role={userData.role} />
            ) : navPage === 1 ? (
                <UnsubmittedClaims colourMode={colourMode} userData={userData} setNavPage={setNavPage} setClaimIdForEdit={setClaimIdForEdit} />
            ) : navPage === 3 ? (
                <SubmittedClaims ids={[userData.employees]} colourMode={colourMode} role={userData.role} />
            ) : (
                <p>Error: Page not found</p>
            )}
        </>
    );
}

export default Manager;