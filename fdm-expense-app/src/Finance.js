import './styles/Colours.css';
import './styles/Forms.css';
import './styles/Buttons.css';
import axios from "axios";
import {useEffect, useState} from "react";
import FinanceClaimView from "./FinanceClaimView";
const BASE_URL = "http://localhost:8000/api";

function Finance({userData,colourMode,navPage,pageLanguage}) {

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
        axios.post("http://localhost:8000/api/export_csv/", downloadformData, {
            responseType: 'blob' // Important for file downloads
        })
            .then(response => {
                // Create a URL for the blob
                const url = window.URL.createObjectURL(new Blob([response.data]));

                // Create a temporary anchor element to trigger download
                const link = document.createElement('a');
                link.href = url;

                // Extract filename from Content-Disposition header (if available)
                const contentDisposition = response.headers['content-disposition'];
                let fileName = 'FinanceApprovedClaims.csv'; // Default name

                if (contentDisposition) {
                    const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
                    if (fileNameMatch && fileNameMatch[1]) {
                        fileName = fileNameMatch[1];
                    }
                }

                link.setAttribute('download', fileName);
                document.body.appendChild(link);

                // Trigger download
                link.click();

                // Clean up
                window.URL.revokeObjectURL(url);
                link.remove();
            })
            .catch(error => console.error('Error downloading CSV:', error));
    };

    return (
        <>
            {
                navPage === 0 ? (
                    <FinanceClaimView ids={userData.current.id} colourMode={colourMode} userData={userData} approvable={true} pageLanguage={pageLanguage}/>
                ) : navPage === 1 ? (
                    <div className="form-box">
                        <form onSubmit={downloadClaims}>
                            <label>{!pageLanguage ? "" : pageLanguage["Start Date"]}</label>
                            <input type="date" name="start_date" value={downloadformData.start_date} onChange={handleAddChange} required={true}/>

                            <label>{!pageLanguage ? "" : pageLanguage["End Date"]}</label>
                            <input type="date" name="end_date" value={downloadformData.end_date} onChange={handleAddChange} required={true}/>

                            <label>{!pageLanguage ? "" : pageLanguage["Country"]}</label>
                            <select name="country" value={downloadformData.country} onChange={handleAddChange} required={true}>
                                <option value="United-Kingdom">{!pageLanguage ? "" : pageLanguage["United Kingdom"]}</option>
                                <option value="Germany">{!pageLanguage ? "" : pageLanguage["Germany"]}</option>
                                <option value="United-States">{!pageLanguage ? "" : pageLanguage["United States"]}</option>
                                <option value="Canada">{!pageLanguage ? "" : pageLanguage["Canada"]}</option>
                                <option value="Switzerland">{!pageLanguage ? "" : pageLanguage["Switzerland"]}</option>
                                <option value="Poland">{!pageLanguage ? "" : pageLanguage["Poland"]}</option>
                                <option value="South-Africa">{!pageLanguage ? "" : pageLanguage["South Africa"]}</option>
                                <option value="Hong-Kong">{!pageLanguage ? "" : pageLanguage["Hong Kong"]}</option>
                                <option value="Singapore">{!pageLanguage ? "" : pageLanguage["Singapore"]}</option>
                                <option value="China">{!pageLanguage ? "" : pageLanguage["China"]}</option>
                                <option value="Australia">{!pageLanguage ? "" : pageLanguage["Australia"]}</option>
                                <option value="New-Zealand">{!pageLanguage ? "" : pageLanguage["New Zealand"]}</option>
                            </select>

                            <label>{!pageLanguage ? "" : pageLanguage["Claim Type"]}</label>
                            <select name="claim_type" value={downloadformData.claim_type} onChange={handleAddChange}>
                                <option value="">{!pageLanguage ? "" : pageLanguage["Select Type"]}</option>
                                <option value="Travel">{!pageLanguage ? "" : pageLanguage["Travel"]}</option>
                                <option value="Accommodation">{!pageLanguage ? "" : pageLanguage["Accommodation"]}</option>
                                <option value="Food">{!pageLanguage ? "" : pageLanguage["Food"]}</option>
                                <option value="Other">{!pageLanguage ? "" : pageLanguage["Other"]}</option>
                            </select>

                            <button className="bigGreen" type="submit">{!pageLanguage ? "" : pageLanguage["Download Claims"]}</button>
                        </form>
                    </div>
                ) : null
            }
        </>
    );
}
export default Finance;