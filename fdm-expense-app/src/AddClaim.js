import './styles/App.css';
import './styles/AddClaim.css';
import './styles/Buttons.css';
import axios from "axios";
import {useEffect, useRef, useState} from "react";
import Modal from "react-modal";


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
    const [errorPopUp, setErrorPopUp] = useState(false);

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
        if (e.target.id === "amount") {
            let val = e.target.value;
            val*=100;
            val = Math.round(val);
            val/=100;
            const updatedClaims = [...claims];
            updatedClaims[index] = { ...updatedClaims[index], [e.target.name]: val };
            setClaims(updatedClaims);
        }
        else {
            const updatedClaims = [...claims];
            updatedClaims[index] = { ...updatedClaims[index], [e.target.name]: e.target.value };
            setClaims(updatedClaims);
        }

    };

    const validateClaims = () => {
        for (const claim of claims) {
            if (!claim.title || !claim.type || !claim.vendor ||
                !claim.amount || !claim.currency || !claim.description) {
                return false;
            }
        }

        for (let i = 0; i < claims.length; i++) {
            if (!images[i]) {
                return false;
            }
        }

        return true;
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

    const deleteButtonHandler = (index) => {
        setClaims(prev => prev.filter((_, i) => i !== index));
        setImages(prev => {
            const newImages = {...prev};
            delete newImages[index];
            return newImages;
        });
    }

    const handleFileChange = (index, e) => {
        const file = e.target.files[0];
        setImages({ ...images, [index]: file });
    };

    // Here I am assuming the backend will send array of ids of the cliams submitted so send list of claims -> recieve claims id in order-> then send corresponding images
    const saveClaims = (e) => {
        if (validateClaims()) {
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
        } else {
            setErrorPopUp(true);
        }

    };

    const saveButtonHandler = (e) => {
        e.preventDefault();
        saveClaims();
        switchPages();
    }

    const submitButtonHandler = (e) => {
        e.preventDefault(e);
        if (validateClaims()) {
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
        } else {
            setErrorPopUp(true);
        }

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

    const errorStyle = {
        overlay: {
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
        },
        content: {
            top: '30%',
            left: '50%',
            right: 'auto',
            bottom: 'auto',
            transform: 'translate(-50%, -50%)',
            padding: '2rem',
            border: '4px solid',
            borderRadius: '12px',
            borderColor: 'rgba(186, 232, 61, 1)',
            backgroundColor: '#fff',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
            maxWidth: '500px',
            width: '100%',
            justifyItems: 'left',
        },
    };

    return (
        <div className="addClaim"> {/* div? */}{/*react-dom-client.development.js:2481 In HTML,
                                                    <form> cannot be a descendant of <form>.
                                                    This will cause a hydration error. */}
            <Modal isOpen={errorPopUp} onRequestClose={() => setErrorPopUp(false)} contentLabel="add claim error pop up" style={errorStyle}>
                <button className={'x'} onClick={() => setErrorPopUp(false)}>x</button>
                <p className={'error-text'}>Please answer all inputs</p>
            </Modal>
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
                                        <input type="number" name="amount" min="0" step="0.01" id="amount" placeholder="Amount" value={claim.amount} onChange={(e) => handleClaimChange(index, e)} required={true}/>
                                    </div>
                                    <div id="description">
                                        <label>Description:</label>
                                        <textarea name="description" value={claim.description} onChange={(e) => handleClaimChange(index, e)} required={true}></textarea>
                                    </div>
                                    <div id="proof">
                                        <label>Proof (Image):</label>
                                        <input type="file" name="image" onChange={(e) => handleFileChange(index, e)} required={true} />
                                    </div>
                                    {images[index] ? (
                                        <img src={URL.createObjectURL(images[index])} alt="Proof Preview"/>
                                    ) : (
                                        <span>No image selected</span>
                                    )}
                                    <button className="smallRed" type="button" onClick={() => {deleteButtonHandler(index)}}>Delete</button>
                                </form>
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className="button-box">
                <button className="smallRed" type="button" onClick={cancelButtonHandler}>Cancel</button>
                <button className="smallYellow" type="button" onClick={saveButtonHandler}>Save</button>
                <button className="smallGreen" type="submit" onClick={submitButtonHandler}>Submit</button>
            </div>
        </div>
    );
}

export default AddClaim;