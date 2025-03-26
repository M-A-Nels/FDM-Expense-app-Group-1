import './styles/App.css';
import axios from "axios";
import {useEffect, useState} from "react";
import logo from "./images/logo1.png";
import SubmittedClaims from "./SubmittedClaims";
const BASE_URL = "http://localhost:8000/api";

function Finance({userData,colourMode}) {
    return (
        <>
            <SubmittedClaims ids={userData.id} colourMode={colourMode} userData={userData} role={userData.role} approvable={true}/>
        </>
    );
}
export default Finance;