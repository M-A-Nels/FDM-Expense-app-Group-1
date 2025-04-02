import {useEffect, useState} from "react";
import SubmittedClaims from "./SubmittedClaims";
import UnsubmittedClaims from "./UnsubmittedClaims";
import AddClaim from "./AddClaim";


function EmployeeAndManager({userData,colourMode,navPage,setNavPage}) {

    // userData.employees is a array of employee ids
    const [claimIdForEdit, setClaimIdForEdit] = useState(null);

    return (
        <>
            {
                navPage === 0 ? (
                    <SubmittedClaims ids={[userData.current.id]} colourMode={colourMode} role={userData.current.role} approvable={false}/>
                ) : navPage === 1 ? (
                    <UnsubmittedClaims colourMode={colourMode} userData={userData} setNavPage={setNavPage} setClaimIdForEdit={setClaimIdForEdit}/>
                ) : navPage === 2 ? (
                    <AddClaim colourMode={colourMode} userData={userData} navPage={navPage} setNavPage={setNavPage} claimId={claimIdForEdit} setClaimId={setClaimIdForEdit}/>
                ) : navPage === 3 ? (
                    <SubmittedClaims ids={userData.current.employee_user_ids} colourMode={colourMode} role={userData.current.role} approvable={true}/>
                ) : (
                    <p>Error</p>
                )
            }
        </>
    );
}

export default EmployeeAndManager;