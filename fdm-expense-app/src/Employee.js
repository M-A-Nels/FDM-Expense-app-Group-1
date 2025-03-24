import './styles/App.css';
import axios from "axios";
import {useEffect, useState} from "react";
import SubmittedClaims from "./SubmittedClaims";
import UnsubmittedClaims from "./UnsubmittedClaims";
import AddClaim from "./AddClaim";


function Employee({userData,colourMode,navPage,setNavPage}) {

    // userData.employees is a array of employee ids
    const [claimIdForEdit, setClaimIdForEdit] = useState(null);

    return (
        <>
            {
                navPage === 0 ? (
                    <SubmittedClaims ids={[userData.id]} colourMode={colourMode} role={userData.role}/>
                ) : navPage === 1 ? (
                    <UnsubmittedClaims colourMode={colourMode} userData={userData} setNavPage={setNavPage} setClaimIdForEdit={setClaimIdForEdit}/>
                ) : navPage === 2 ? (
                    <AddClaim colourMode={colourMode} userData={userData} navPage={navPage} setNavPage={setNavPage} claimId={claimIdForEdit}/>
                ) : navPage === 3 ? (
                    <SubmittedClaims ids={userData.employees} colourMode={colourMode} role={userData.role}/>
                ) : (
                    <p>Error</p>
                )
            }
        </>
    );
}

export default Employee;