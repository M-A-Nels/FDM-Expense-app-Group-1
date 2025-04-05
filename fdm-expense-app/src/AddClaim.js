import './styles/App.css';
import axios from "axios";
import {useEffect, useRef, useState} from "react";


function AddClaim({userData,colourMode,navPage,setNavPage,claimId,setClaimId}) {
    const [claims, setClaims] = useState([{
        vendor: "",
        title: "",
        type: "",
        description: "",
        amount: "",
        currency: "",
    }]);
    const [images, setImages] = useState({});

    useEffect(() => {
        if (claimId !== null) {
            axios.post("http://127.0.0.1:8000/api/getUnsubmittedClaim/", {
                claim_id: claimId
            }).then((response) => {
                setClaims(response.data);
                setClaimId(null);
            }).catch((error) => {console.log(error)});
        }
    }, []);

    const handleClaimChange = (index, e) => {
        const updatedClaims = [...claims];
        updatedClaims[index] = { ...updatedClaims[index], [e.target.name]: e.target.value };
        setClaims(updatedClaims);
    };

    const addButtonHandler = () => {
        setClaims([...claims, {
            vendor: "",
            title: "",
            type: "",
            description: "",
            amount: "",
            currency: "",
        }]);
    };

    const handleFileChange = (index, e) => {
        const file = e.target.files[0];
        setImages({ ...images, [index]: file });
    };

    // Here I am assuming the backend will send array of ids of the cliams submitted so send list of claims -> recieve claims id in order-> then send corresponding images
    const saveClaims = (e) => {
        axios.post("http://127.0.0.1:8000/api/addClaimData/", {
            user_id: userData.current.id,
            claims: claims,
        }).then(response => {
                const claimIds = response.data;
                return Promise.all(
                    claimIds.map((id, index) => {
                        if (images[index]) {
                            const formData = new FormData();

                            formData.append("proof", images[index]);
                            formData.append("claim_id", id);

                            return axios.post("http://127.0.0.1:8000/api/addClaimImages/", formData, {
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

    const saveButtonHandler = (e) => {
        e.preventDefault();
        saveClaims();
        switchPages();
    }

    const submitButtonHandler = (e) => {
        e.preventDefault(e);
        axios.post("http://127.0.0.1:8000/api/addClaimData/", {
            user_id: userData.current.id,
            claims: claims,
        }).then(response => {
            const claimIds = response.data;
            return Promise.all(
                claimIds.map((id, index) => {
                    if (images[index]) {
                        const formData = new FormData();

                        formData.append("proof", images[index]);
                        formData.append("claim_id", id);

                        return axios.post("http://127.0.0.1:8000/api/addClaimImages/", formData, {
                            headers: { "Content-Type": "multipart/form-data" }
                        });
                    }
                }).filter(req => req !== undefined)
            ).then(() => {
                return Promise.all(
                    claimIds.map(id => {
                        return axios.post("http://127.0.0.1:8000/api/submitClaim/", {
                            id: id
                        });
                    })
                );
            });
        }).catch(error => {
            console.error("Error submitting claims:", error);
        });
        switchPages();
    }

    const cancelButtonHandler = (e) => {
        e.preventDefault();
        switchPages();
    }

    const switchPages = () => {
        setClaims([{}]);
        setImages({});
        setNavPage(1);
    }

    return (
        <form>
            {claims.map((claim, index) => (
                <div key={index}>
                    <label>Title:</label>
                    <input type="text" name="title" value={claim.title} onChange={(e) => handleClaimChange(index, e)} required={true} />

                    <label>Type:</label>
                    <select name="type" value={claim.type} onChange={(e) => handleClaimChange(index, e)} required={true}>
                        <option value="">Select Type</option>
                        <option value="travel">Travel</option>
                        <option value="food">Food</option>
                        <option value="accommodation">accommodation</option>
                        <option value="other">Other</option>
                    </select>

                    <label>Vendors:</label>
                    <input type="text" name="vendor" value={claim.vendor} onChange={(e) => handleClaimChange(index, e)} required={true} />

                    <label>Description:</label>
                    <textarea name="description" value={claim.description} onChange={(e) => handleClaimChange(index, e)} required={true}></textarea>

                    <label>Currency & Amount:</label>
                    <select name="currency" value={claim.currency} onChange={(e) => handleClaimChange(index, e)} required={true}>
                        <option value="" disabled>Select Currency</option>
                        <option value="GBP">GBP - £</option>
                        <option value="EUR">EUR - €</option>
                        <option value="USD">USD - $</option>
                        <option value="CAD">CAD - $</option>
                        <option value="CHF">CHF - Fr</option>
                        <option value="PLN">PLN - zł</option>
                        <option value="ZAR">ZAR - R</option>
                        <option value="HKD">HKD - $</option>
                        <option value="SGD">SGD - $</option>
                        <option value="CNY">CNY - ¥</option>
                        <option value="AUD">AUD - $</option>
                        <option value="NZD">NZD - $</option>
                    </select>
                    <input type="text" name="amount" value={claim.amount} onChange={(e) => handleClaimChange(index, e)} required={true}/>

                    <label>Proof (Image):</label>
                    <input type="file" name="image" onChange={(e) => handleFileChange(index, e)} required={true}/>
                </div>
            ))}

            <button type="button" onClick={addButtonHandler}>Add Another Claim</button>
            <button type="button" onClick={cancelButtonHandler}>cancel</button>
            <button type="button" onClick={saveButtonHandler}>Save</button>
            <button type="submit" onClick={submitButtonHandler}>Submit</button>
        </form>
    );
}

export default AddClaim;