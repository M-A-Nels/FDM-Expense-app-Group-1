import './styles/App.css';
import './styles/AddClaim.css';
import './styles/Buttons.css';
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
    const [isSmallScreen, setIsSmallScreen] = useState(false);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth <= 655) {
                setIsSmallScreen(true);
            } else {
                setIsSmallScreen(false);
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    useEffect(() => {
        if (claimId !== null) {
            axios.post("http://127.0.0.1:8000/api/getUnsubmittedClaim/", {
                claim_id: claimId
            }).then((response) => {
                setClaims(response.data);
                setClaimId(null);
            }).catch((error) => {console.log(error)});
        }
    }, [claimId]);

    const handleClaimChange = (index, e) => {
        const updatedClaims = [...claims];
        updatedClaims[index] = { ...updatedClaims[index], [e.target.name]: e.target.value };
        setClaims(updatedClaims);
    };

    const addButtonHandler = () => {
        setClaims([...claims,{
            vendor: "",
            title: "",
            type: "",
            description: "",
            amount: "",
            currency: "",
        }]);

        setImages((prevImages) => ({
            ...prevImages,
            [claims.length]: null
        }));
    };

    const handleFileChange = (index, e) => {
        const file = e.target.files[0];
        if (file) {
            const previewUrl = URL.createObjectURL(file);
            setImages((prevImages) => ({
                ...prevImages,
                [index]: {file, previewUrl}
            }));
        }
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

                            formData.append("proof", images[index].file);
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

    const saveAllButtonHandler = (e) => {
        e.preventDefault();
        saveClaims();
        switchPages(1);
    }

    const submitAllButtonHandler = (e) => {
        // TODO: remember to block if not all fields are filled in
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
        switchPages(1);
    }

    const submitButtonHandler = (e) => {
        e.preventDefault();
        // sumit a single claim
    }

    const saveButtonHandler = (e) => {
        e.preventDefault();
        // save a single claim
    }

    const deleteButtonHandler = (e) => {
        e.preventDefault();
        // delete a single claim
    }

    const cancelButtonHandler = (e) => {
        e.preventDefault();
        switchPages(1);
    }

    const switchPages = (pageNum) => {
        setClaims([{}]);
        setImages({});
        setNavPage(pageNum);
    }

    return (
        <form className="addClaim"> {/* div? */}{/*react-dom-client.development.js:2481 In HTML,
                                                    <form> cannot be a descendant of <form>.
                                                    This will cause a hydration error. */}
            <div className="all-forms">
                <button className="smallPurple" type="button" onClick={addButtonHandler}>+ Add Another Claim</button>
                {[...claims].reverse().map((claim, reversed) => {
                    const index = claims.length - 1 - reversed;
                    return (
                        <div key={index}>
                            <div className="form-box" key={index}>
                                <form>
                                    <label>Title:</label>
                                    <input type="text" placeholder="Title" name="title" value={claim.title} onChange={(e) => handleClaimChange(index, e)} required={true} />

                                    <label>Type:</label>
                                    <select name="type" value={claim.type} onChange={(e) => handleClaimChange(index, e)} required={true}>
                                        <option value="">Select Type</option>
                                        <option value="travel">Travel</option>
                                        <option value="food">Food</option>
                                        <option value="accommodation">accommodation</option>
                                        <option value="other">Other</option>
                                    </select>

                                    <label>Vendors:</label>
                                    <input type="text" placeholder="Vendors" name="vendor" value={claim.vendor} onChange={(e) => handleClaimChange(index, e)} required={true} />

                                    <label >Currency, Amount:</label>
                                    <div>
                                        <select id="currency" name="currency" value={claim.currency} onChange={(e) => handleClaimChange(index, e)} required={true}>
                                            <option value="" disabled>{isSmallScreen ? 'CUR' : 'Currency'}</option>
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
                                        <input id="amount" placeholder="Amount" type="text" name="amount" value={claim.amount} onChange={(e) => handleClaimChange(index, e)} required={true}/>
                                    </div>
                                    <div id="description">
                                        <label>Description:</label>
                                        <textarea name="description" value={claim.description} onChange={(e) => handleClaimChange(index, e)} required={true}></textarea>
                                    </div>
                                    <div id="proof">
                                        <label>Proof (Image):</label>
                                        <input type="file" name="image" onChange={(e) => handleFileChange(index, e)} required={true} />
                                    </div>
                                    {images[index]?.previewUrl ? (
                                        <img src={images[index].previewUrl} alt="Proof Preview"/>
                                    ) : (
                                        <span>No image selected</span>
                                    )}
                                    <button className="smallRed" type="button" onClick={deleteButtonHandler}>Delete</button>
                                    <div className="claim-button-box">
                                        <button className="smallYellow" type="button" onClick={saveButtonHandler}>Save</button>
                                        <button className="smallGreen" type="submit" onClick={submitButtonHandler}>Submit</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className="button-box">
                <button className="smallRed" type="button" onClick={cancelButtonHandler}>Cancel</button>
                <button className="smallYellow" type="button" onClick={saveAllButtonHandler}>Save All</button>
                <button className="smallGreen" type="submit" onClick={submitAllButtonHandler}>Submit All</button>
            </div>
        </form>
    );
}

export default AddClaim;