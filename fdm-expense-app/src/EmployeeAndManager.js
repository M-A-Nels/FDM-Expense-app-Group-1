import {useEffect, useState} from "react";
import SubmittedClaims from "./SubmittedClaims";
import UnsubmittedClaims from "./UnsubmittedClaims";
import AddClaim from "./AddClaim";
import ManageClaims from "./ManageClaims";


function EmployeeAndManager({userData,colourMode,navPage,setNavPage, pageLanguage}) {

    // userData.employees is a array of employee ids
    const [claimIdForEdit, setClaimIdForEdit] = useState(null);

    return (
        <>
            {
                navPage === 0 ? (
                    <AddClaim colourMode={colourMode} userData={userData} navPage={navPage} setNavPage={setNavPage} claimId={claimIdForEdit} setClaimId={setClaimIdForEdit} pageLanguage={pageLanguage}/>
                ) : navPage === 1 ? (
                    <UnsubmittedClaims colourMode={colourMode} navPage={navPage} userData={userData} setNavPage={setNavPage} setClaimIdForEdit={setClaimIdForEdit} pageLanguage={pageLanguage}/>
                ) : navPage === 2 ? (
                    <SubmittedClaims ids={[userData.current.id]} colourMode={colourMode} role={userData.current.role} navPage={navPage} pageLanguage={pageLanguage}/>
                ) : navPage === 3 ? (
                    <ManageClaims ids={userData.current.employee_user_ids} colourMode={colourMode} navPage={navPage} pageLanguage={pageLanguage}/>
                ) : (
                    <p>Error</p>
                )
            }
        </>
    );
}

export default EmployeeAndManager;