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


// Add claim images
export const addClaimImages = async (claimId, proofUrl) => {
    try {
        const formData = new FormData();
        formData.append("claimId", claimId);
        formData.append("proofUrl", proofUrl);
        const response = await axios.post(`${BASE_URL}/addClaimImages`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
    } catch (error) {
        console.error("Error adding claim images:", error);
        throw error;
    }
};

// Fetch finance claims
export const fetchFinanceClaims = async (financeId) => {
    try {
        const response = await axios.post(`${BASE_URL}/financeClaims`, { financeId });
        return response.data;
    } catch (error) {
        console.error("Error fetching finance claims:", error);
        throw error;
    }
};

// Sort finance claims
export const sortFinanceClaims = async (financeId, sortType) => {
    try {
        const response = await axios.post(`${BASE_URL}/sortClaimsFinance`, { financeId, sortType });
        return response.data;
    } catch (error) {
        console.error("Error sorting finance claims:", error);
        throw error;
    }
};

// Approve claim by manager
export const approveClaimByManager = async (claimId) => {
    try {
        const response = await axios.post(`${BASE_URL}/managerApproved`, { claimId });
        return response.data;
    } catch (error) {
        console.error("Error approving claim by manager:", error);
        throw error;
    }
};

// Approve claim by finance
export const approveClaimByFinance = async (claimId, amount) => {
    try {
        const response = await axios.post(`${BASE_URL}/financeApproved`, { claimId, amount });
        return response.data;
    } catch (error) {
        console.error("Error approving claim by finance:", error);
        throw error;
    }
};

// Fetch proof image for a claim
export const fetchClaimImage = async (claimId) => {
    try {
        const response = await axios.post(`${BASE_URL}/getImage`, { claimId });
        return response.data;
    } catch (error) {
        console.error("Error fetching claim image:", error);
        throw error;
    }
};