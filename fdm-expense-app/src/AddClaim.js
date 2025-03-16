import './App.css';
import axios from "axios";
import {useEffect, useState} from "react";


function AddClaim({userData,colourMode,navPage,setNavPage}) {
    const [claims, setClaims] = useState([]);
    const [images, setImages] = useState({});

    const handleClaimChange = (index, e) => {
        const updatedClaims = [...claims];
        updatedClaims[index] = { ...updatedClaims[index], [e.target.name]: e.target.value };
        setClaims(updatedClaims);
    };

    const addNewClaim = () => {
        setClaims([...claims, { title: "", type: "", description: "", amount: "" }]);
    };

    const handleFileChange = (index, e) => {
        const file = e.target.files[0];
        setImages({ ...images, [index]: file });
    };

    // Here I am assuming the backend will send array of ids of the cliams submitted so send list of claims -> recieve claims id in order-> then send corresponding images
    const submitClaims = (e) => {
        e.preventDefault();
        axios.post("http://localhost:8000/api/addClaimData", claims)
            .then(response => {
                const claimIds = response.data;
                return Promise.all(
                    claimIds.map((id, index) => {
                        if (images[index]) {
                            const formData = new FormData();
                            formData.append("image", images[index]);
                            formData.append("id", id);

                            return axios.post("http://localhost:8000/api/addClaimImages", formData, {
                                headers: { "Content-Type": "multipart/form-data" }
                            });
                        }
                    }).filter(req => req !== undefined)
                );
            })
            .catch(error => {
                console.error("Error submitting claims:", error);
            });
    };

    return (
        <>
            {navPage === 2 ? (
                <form onSubmit={submitClaims}>
                    {claims.map((claim, index) => (
                        <div key={index}>
                            <label>Title:</label>
                            <input type="text" name="title" value={claim.title} onChange={(e) => handleClaimChange(index, e)} required={true} />

                            <label>Type:</label>
                            <select name="type" value={claim.type} onChange={(e) => handleClaimChange(index, e)} required={true}>
                                <option value="">Select Type</option>
                                <option value="Travel">Travel</option>
                                <option value="Food">Food</option>
                                <option value="Lodging">Lodging</option>
                                <option value="Other">Other</option>
                            </select>

                            <label>Description:</label>
                            <textarea name="description" value={claim.description} onChange={(e) => handleClaimChange(index, e)} required={true}></textarea>

                            <label>Amount:</label>
                            <input type="number" name="amount" value={claim.amount} onChange={(e) => handleClaimChange(index, e)} required={true}/>

                            <label>Proof (Image):</label>
                            <input type="file" name="image" onChange={(e) => handleFileChange(index, e)} required={false}/>
                        </div>
                    ))}

                    <button type="button" onClick={addNewClaim}>Add Another Claim</button>
                    <button type="button" onClick={submitClaims}>cancel</button>
                    <button type="button" onClick={submitClaims}>Save</button>
                    <button type="submit">Submit</button>
                </form>
            ) : (
                <p>Error</p>
            )}
        </>
    );
}

export default AddClaim;