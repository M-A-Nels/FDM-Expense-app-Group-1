import './styles/App.css';
import axios from "axios";
import {useEffect, useState} from "react";
import logo from "./images/logo1.png";
import FinanceClaimView from "./FinanceClaimView";
const BASE_URL = "http://localhost:8000/api";

function Finance({userData,colourMode}) {
    return (
        <>
            <FinanceClaimView ids={userData.current.id} colourMode={colourMode} userData={userData} approvable={true}/>
        </>
    );
}
export default Finance;