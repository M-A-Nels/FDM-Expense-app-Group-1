import './styles/App.css';
import './styles/AddClaim.css';
import './styles/Buttons.css';
import './styles/PopUp.css';
import axios from "axios";
import {useEffect, useRef, useState} from "react";
import Modal from "react-modal";


function AddClaim({userData,colourMode,navPage,setNavPage,claimId,setClaimId, pageLanguage}) {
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
    const [editImgUrl, setEditImgUrl] = useState(null);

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
                let img = response.data["0"].image.replace(/\\/g, '/')
                setEditImgUrl(img);
                setClaimId(null);
                setImages([img])
            }).catch((error) => {console.log(error)});
        }
    }, [claimId]);

    const handleClaimChange = (index, e) => {
        if (e.target.id === "amount") {
            let val = e.target.value;
            val*=100;
            val = Math.floor(val);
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
            if (editImgUrl) {
                updateClaim();
            } else {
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
                                    headers: {"Content-Type": "multipart/form-data"}
                                });
                            }
                        }).filter(req => req !== undefined)
                    );
                }).catch(error => {
                    console.error("Error submitting claims:", error);
                });
            }
        } else {
            setErrorPopUp(true);
        }

    };

    const saveButtonHandler = (e) => {
        e.preventDefault();
        saveClaims();
        switchPages(1);
    }

    const submitButtonHandler = (e) => {
        e.preventDefault(e);
        if (validateClaims()) {
            if (editImgUrl) {
                updateClaim();
            } else {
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

            }
            switchPages(2);
        } else {
            setErrorPopUp(true);
        }

    }

    const cancelButtonHandler = (e) => {
        e.preventDefault();
        switchPages(2);
    }

    const switchPages = (num) => {
        setClaims([{}]);
        setImages({});
        setEditImgUrl(null)
        setNavPage(num);
    }

    const errorStyle = {
        overlay: {
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
        },
        content: {
            top: '12rem',
            left: '50%',
            right: 'auto',
            bottom: 'auto',
            transform: 'translate(-50%, -50%)',
            padding: '2rem',
            border: '4px solid',
            borderRadius: '12px',
            borderColor: 'var(--dark-white)',
            backgroundColor: 'var(--black)',
            opacity: '0.96',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
            maxWidth: '500px',
            width: '100%',
            justifyItems: 'center',
        },
    };

    const updateClaim = () => {
        if (validateClaims()) {
            axios.post("http://127.0.0.1:8000/api/updateClaimData/", {
                user_id: userData.current.id,
                claims: claims,
                img_url: editImgUrl,
            }).catch(error => {
                console.error("Error submitting claims:", error);
            });
        } else {
            setErrorPopUp(true);
        }
    }

    return (
        <div className="addClaim">
            <Modal isOpen={errorPopUp} onRequestClose={() => setErrorPopUp(false)} contentLabel={!pageLanguage ? "" : pageLanguage["Add Claim Error Popup"]} style={errorStyle}>
                <button className={'popup-txt x'} onClick={() => setErrorPopUp(false)}>x</button>
                <p className={'popup-txt error-text'}>{!pageLanguage ? "" : pageLanguage["Please answer all inputs"]}</p>
            </Modal>
            <div className="all-forms">
                <button className="smallPurple" type="button" onClick={addButtonHandler}>+ {!pageLanguage ? "" : pageLanguage["Add Another Claim"]}</button>
                {[...claims].reverse().map((claim, reversed) => {
                    const index = claims.length - 1 - reversed;
                    return (
                        <div key={index}>
                            <div className="form-box" key={index}>
                                <form>
                                    <label>{!pageLanguage ? "" : pageLanguage["Title"]}:</label>
                                    <input type="text" placeholder={!pageLanguage ? "" : pageLanguage["Title"]} name="title" value={claim.title} onChange={(e) => handleClaimChange(index, e)} required={true} />

                                    <label>{!pageLanguage ? "" : pageLanguage["Type"]}:</label>
                                    <select name="type" value={claim.type} onChange={(e) => handleClaimChange(index, e)} required={true}>
                                        <option value="">{!pageLanguage ? "" : pageLanguage["Select Type"]}</option>
                                        <option value="travel">{!pageLanguage ? "" : pageLanguage["Travel"]}</option>
                                        <option value="food">{!pageLanguage ? "" : pageLanguage["Food"]}</option>
                                        <option value="accommodation">{!pageLanguage ? "" : pageLanguage["Accommodation"]}</option>
                                        <option value="other">{!pageLanguage ? "" : pageLanguage["Other"]}</option>
                                    </select>

                                    <label>{!pageLanguage ? "" : pageLanguage["Vendors"]}:</label>
                                    <input type="text" placeholder={!pageLanguage ? "" : pageLanguage["Vendors"]} name="vendor" value={claim.vendor} onChange={(e) => handleClaimChange(index, e)} required={true} />

                                    <label>{!pageLanguage ? "" : pageLanguage["Currency, Amount"]}:</label>
                                    <div>
                                        <select id="currency" name="currency" value={claim.currency} onChange={(e) => handleClaimChange(index, e)} required={true}>
                                            <option value="" disabled>{!pageLanguage ? "" : (isSmallScreen ? pageLanguage["CUR"] : pageLanguage["Currency"])}</option>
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
                                        <input type="number" name="amount" min="0" step="0.01" id="amount" placeholder={!pageLanguage ? "" : pageLanguage["Amount"]} value={claim.amount} onChange={(e) => handleClaimChange(index, e)} required={true}/>
                                    </div>
                                    <div id="description">
                                        <label>{!pageLanguage ? "" : pageLanguage["Description"]}:</label>
                                        <textarea name="description" value={claim.description} onChange={(e) => handleClaimChange(index, e)} required={true}></textarea>
                                    </div>
                                    <div id="proof">
                                        <label>{!pageLanguage ? "" : pageLanguage["Proof (Image)"]}:</label>
                                        <input type="file" name="image" onChange={(e) => handleFileChange(index, e)} required={true} />
                                    </div>
                                    {editImgUrl? (
                                        <img src={editImgUrl} alt={!pageLanguage ? "" : pageLanguage["Proof Preview"]}/>
                                    ) : images[index] ? (
                                        <img src={URL.createObjectURL(images[index])} alt={!pageLanguage ? "" : pageLanguage["Proof Preview"]}/>
                                    ) :  (
                                        <span>{!pageLanguage ? "" : pageLanguage["No image selected"]}</span>
                                    )}
                                    <button className="smallRed" type="button" onClick={() => {deleteButtonHandler(index)}}>{!pageLanguage ? "" : pageLanguage["Delete"]}</button>
                                </form>
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className="button-box">
                <button className="smallRed" type="button" onClick={cancelButtonHandler}>{!pageLanguage ? "" : pageLanguage["Cancel"]}</button>
                <button className="smallYellow" type="button" onClick={saveButtonHandler}>{!pageLanguage ? "" : pageLanguage["Save"]}</button>
                <button className="smallGreen" type="submit" onClick={submitButtonHandler}>{!pageLanguage ? "" : pageLanguage["Submit"]}</button>
            </div>
        </div>
    );
}

export default AddClaim;