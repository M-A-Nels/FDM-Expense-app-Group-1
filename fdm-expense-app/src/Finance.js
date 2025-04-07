import './styles/Colours.css';
import './styles/Forms.css';
import axios from "axios";
import {useEffect, useState} from "react";
import logo from "./images/logo1.png";
import FinanceClaimView from "./FinanceClaimView";
const BASE_URL = "http://localhost:8000/api";

function Finance({userData,colourMode,navPage}) {

    const currentDate = new Date().toISOString().split("T")[0];
    const [downloadformData, setDownloadFormData] = useState({
        start_date: "", // no default value
        end_date: currentDate, // default to current date
        country: userData.current.country, // mayber default to userData.current.country
        claim_type: "", // no default value optional
    });

    const ValidateDate = (start_date, end_date) => {
        const startDate = new Date(start_date);
        const endDate = new Date(end_date);

        if (startDate > endDate) {
            alert("Start date cannot be greater than end date.");
            return false;
        }
        return true;
    }

    console.log("Download Form Data:", downloadformData);
    const handleAddChange = (e) => {
        console.log('Name:', e.target.name, 'Value:', e.target.value);
        setDownloadFormData({...downloadformData, [e.target.name]: e.target.value});

        // Validate date if start_date or end_date is changed
        if (e.target.name === "start_date") {
            const isValid = ValidateDate(e.target.value, downloadformData.end_date);
            if (!isValid) {
                // Reset Start Date to empty string if invalid
                setDownloadFormData({...downloadformData, start_date: ""});
                return;
            }
        } else if (e.target.name === "end_date") {
            // Validate End not after current date
            if (e.target.value > currentDate) {
                alert("End date cannot be greater than current date.");
                setDownloadFormData({...downloadformData, end_date: currentDate});
                return;
            }
            const isValid = ValidateDate(downloadformData.start_date, e.target.value); // Validate end after start date is set
            if (!isValid) {
                // Reset End Date to current date if invalid
                setDownloadFormData({...downloadformData, end_date: currentDate});
                return;
            }
        }
    }

    const downloadClaims = (e) => {
        e.preventDefault();
        axios.post("http://localhost:8000/api/export_csv", downloadformData)
            .then(response => console.log(response.data))
            .catch(error => console.error(error));
    };

    return (
        <>
            
            { 
                navPage === 0 ? (
                    <FinanceClaimView ids={userData.current.id} colourMode={colourMode} userData={userData} approvable={true}/>
                ) : navPage === 1 ? (
                        /*<h2>Download Claims</h2>*/
                        <div className="form-box">
                            <form onSubmit={downloadClaims}>
                                <label>Start Date</label>
                                <input type="date" name="start_date" value={downloadformData.start_date} onChange={handleAddChange} required={true}/>

                                <label>End Date</label>
                                <input type="date" name="end_date" value={downloadformData.end_date} onChange={handleAddChange} required={true}/>

                                <label>Country</label>
                                    <select name="country" value={downloadformData.country} onChange={handleAddChange} required={true}>
                                        <option value="United-Kingdom">United Kingdom</option>
                                        <option value="Germany">Germany</option>
                                        <option value="United-States">United States</option>
                                        <option value="Canada">Canada</option>
                                        <option value="Switzerland">Switzerland</option>
                                        <option value="Poland">Poland</option>
                                        <option value="South-Africa">South Africa</option>
                                        <option value="Hong-Kong">Hong Kong</option>
                                        <option value="Singapore">Singapore</option>
                                        <option value="China">China</option>
                                        <option value="Australia">Australia</option>
                                        <option value="New-Zealand">New Zealand</option>
                                    </select>

                                <label>Claim Type</label>
                                <select name="claim_type" value={downloadformData.claim_type} onChange={handleAddChange}>
                                    <option value="">Select Type</option>
                                    <option value="Travel">Travel</option>
                                    <option value="Accommodation">Accommodation</option>
                                    <option value="Food">Food</option>
                                    <option value="Other">Other</option>
                                </select>

                                <button className="submitBtn" type="submit">Download Claims</button>
                            </form>
                        </div>
                ) : null
            }
        </>
    );
}
export default Finance;