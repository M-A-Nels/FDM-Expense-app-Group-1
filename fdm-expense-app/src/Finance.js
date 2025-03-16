import './App.css';
import axios from "axios";
import {useEffect, useState} from "react";
import logo from "./images/logo1.png";
import SubmittedClaims from "./SubmittedClaims";


function Finance({userData,colourMode}) {
    return (
        <>
            <SubmittedClaims ids={userData.employees} colourMode={colourMode} userData={userData}/>
        </>
    );
}

export default Finance;