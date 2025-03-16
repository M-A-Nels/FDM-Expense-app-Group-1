import './App.css';
import axios from "axios";
import {useEffect, useState} from "react";
import SubmittedClaims from "./SubmittedClaims";
import UnsubmittedClaims from "./UnsubmittedClaims";
import AddClaim from "./AddClaim";


function Employee({userData,colourMode,navPage,setNavPage}) {

    // userData.employees is a array of employee ids

    return (
        <>
            {
                navPage === 0 ? (
                    <SubmittedClaims ids={[userData.id]} colourMode={colourMode}/>
                ) : navPage === 1 ? (
                    <UnsubmittedClaims colourMode={colourMode} userData={userData}/>
                ) : navPage === 1 ? (
                    <AddClaim colourMode={colourMode} userData={userData}/>
                ) : navPage === 3 ? (
                    <SubmittedClaims ids={userData.employees} colourMode={colourMode}/>
                ) : (
                    <p>Error</p>
                )
            }
        </>
    );
}

export default Employee;