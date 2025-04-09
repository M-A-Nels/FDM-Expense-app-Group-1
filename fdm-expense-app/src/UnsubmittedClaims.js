import './styles/App.css';
import './styles/Claims.css';
import './styles/Buttons.css';
import './styles/UnsubmittedClaims.css';
import axios from "axios";
import menuIcon from './images/menu.png';
import {useEffect, useRef, useState} from "react";


function UnsubmittedClaims({userData,navPage,colourMode,setNavPage,setClaimIdForEdit,pageLanguage}) {
    const [unsubmittedClaims, setUnsubmittedClaims] = useState([]);
    const [sortOption, setSortOption] = useState("Recent");
    const [expand, setExpand] = useState([]);
    const [images, setImages] = useState([]);
    const [showDetails, setShowDetails] = useState(null);
    const dropdownRef = useRef(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    useEffect(() => {
        getSortedUnsubmittedClaims(null,"recent");
        setTimeout(() => {
            getSortedUnsubmittedClaims(null,"recent");
        },300)
    }, [,navPage]);

    useEffect(() => {
        setSortOption(!pageLanguage ? "" : pageLanguage["Recent"]);
    },[,pageLanguage]);

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        }

        if (dropdownOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [dropdownOpen]);

    const displayEvidence = async (index, claimId) => {
        if (showDetails !== index) {
            let imageUrl = `images/temp/evidence${index}.jpg`; // Default image if not fetched
            try {
                imageUrl = await getImage(claimId);
                // Store the fetched image in the images state array
                setImages(prevImages => {
                    const updatedImages = [...prevImages];
                    updatedImages[index] = imageUrl; // Set image for this specific index
                    return updatedImages;
                });
            } catch (error) {
                console.error("Error fetching image:", error);
            }
            setShowDetails(index);
        } else {
            setShowDetails(null);
        }
    };

    const getSortedUnsubmittedClaims = (e, sort) => {
        axios.post("http://localhost:8000/api/sortUnsubmittedClaims/", {
            id: userData.current.id,
            sort: sort,
        }).then((response) => {
            setUnsubmittedClaims(response.data);
            setExpand(new Array(unsubmittedClaims.length).fill(false));
            setShowDetails(null);
            if (sort === "recent") {
                setSortOption(pageLanguage["Recent"]);
            } else if (sort === "name") {
                setSortOption(pageLanguage["Name"]);
            } else if (sort === "type") {
                setSortOption(pageLanguage["Type"]);
            }
        }).catch((error) => {console.log(error)});
    }

    const getImage = async (claimId) => {
        try {
            const response = await axios.post("http://localhost:8000/api/getImage/", {
                responseType: "blob",  // To handle image as a blob
                params: { id: claimId }
            });
            return response.data.fileUrl.replace(/\\/g, '/'); // Ensure URL format is correct
        } catch (error) {
            console.error("Error fetching image:", error);
            return null;
        }
    };

    const editButtonHandler = (id) => {
        console.log("Editing claim", id);
        setClaimIdForEdit(id);
        setNavPage(0)
    }

    const deleteButtonHandler = (claimId) => {
        axios.post("http://localhost:8000/api/deleteUnsubmittedClaim/", {
            id: claimId,
        }).then(() => {
            getSortedUnsubmittedClaims(null, "recent")
        }).catch((error) => {console.log(error)});
    }

    const submitButtonHandler = (claimId) => {
        axios.post("http://localhost:8000/api/submitClaim/", {
            id: claimId,
        }).then(() => {
            getSortedUnsubmittedClaims(null, "recent")
        }).catch((error) => {console.log(error)});
    }
    
    const submitAllButtonHandler = (e) => {
        e.preventDefault();
        // Ensure all fields are filled (you mentioned this TODO item, so consider validation here)
        axios.post("http://127.0.0.1:8000/api/addClaimData/", {
            user_id: userData.current.id,
            claims: unsubmittedClaims,
        }).then(response => {
            const claimIds = response.data;
            return Promise.all(
                claimIds.map((id, index) => {
                    if (images[index]) {
                        const formData = new FormData();
                        formData.append("proof", images[index]); // Add the image from the images array
                        formData.append("claim_id", id);
    
                        return axios.post("http://127.0.0.1:8000/api/addClaimImages/", formData, {
                            headers: { "Content-Type": "multipart/form-data" }
                        });
                    }
                }).filter(req => req !== undefined)  // Filter out any undefined requests
            ).then(() => {
                return Promise.all(
                    claimIds.map(id => {
                        return axios.post("http://127.0.0.1:8000/api/submitClaim/", { id: id });
                    })
                );
            });
        }).catch(error => {
            console.error("Error submitting claims:", error);
        });
        switchPages(2); // Assuming this switches to another page after submission
    };
    

    const switchPages = (pageNum) => {
        setUnsubmittedClaims([]);
        setNavPage(pageNum);
    }

    return (
        <>
            <h2>{!pageLanguage ? "" : pageLanguage["Unsubmitted Claims"]}</h2>
            <div className={`sort-dropdown ${dropdownOpen ? "open" : ""}`} ref={dropdownRef}>
                <button onClick={() => setDropdownOpen(!dropdownOpen)}>
                    {sortOption}
                    <svg className={`arrow ${dropdownOpen ? "rotated" : ""}`} width="14" height="14" viewBox="0 0 24 24">
                        <path d="M7 10l5 5 5-5z" fill="currentColor" />
                    </svg>
                </button>
                {dropdownOpen && (
                    <ul className="sort-dropdown-menu">
                        <li onClick={(e) => getSortedUnsubmittedClaims(e, "recent")}>
                            {!pageLanguage ? "" : pageLanguage["Recent"]}
                        </li>
                        <li onClick={(e) => getSortedUnsubmittedClaims(e, "name")}>
                            {!pageLanguage ? "" : pageLanguage["Name"]}
                        </li>
                        <li onClick={(e) => getSortedUnsubmittedClaims(e, "type")}>
                            {!pageLanguage ? "" : pageLanguage["Type"]}
                        </li>
                    </ul>
                )}
            </div>
            {unsubmittedClaims.length === 0 ? (
                <div className="no-claims">
                    <h3>{!pageLanguage ? "" : pageLanguage["No claims"]}</h3>
                </div>
            ) : (
                <div className="claim-section">
                    <div className="claim-list">
                        {unsubmittedClaims.map((claim, index) => {
                            return (
                                <button className={"text-left"} onClick={() => displayEvidence(index, claim.id)}>
                                    <div className="claim-box" key={index}>
                                        <div className="col-one" onClick={() => displayEvidence(index, claim.id)}>
                                            <h3>{claim.title}</h3>
                                            <p>{`${claim.vendor} (${claim.type})`}</p>
                                        </div>
                                        <div className="col-two" onClick={() => displayEvidence(index, claim.id)}>
                                            <div>
                                                <h3>{!pageLanguage ? "" : pageLanguage["Total"]}</h3>
                                                <p>{claim.currency} {claim.amount}</p>
                                            </div>
                                        </div>
                                        {showDetails === index && (
                                            <div className="details">
                                                <div className="description">
                                                    <h3>{!pageLanguage ? "" : pageLanguage["Description"]}</h3>
                                                    <p>{claim.description}</p>
                                                </div>
                                                <div>
                                                    {images[index] ? (
                                                        <img src={images[index]} alt={`Evidence ${claim.id}`} />
                                                    ) : (
                                                        <img src={menuIcon} alt={`Evidence ${claim.id}`} />
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                        <div className="actionButtons">
                                            <button className="smallRed" onClick={() => { deleteButtonHandler(claim.id) }}>
                                                {!pageLanguage ? "" : pageLanguage["Delete"]}
                                            </button>
                                            <button className="smallYellow" onClick={() => { editButtonHandler(claim.id) }}>
                                                {!pageLanguage ? "" : pageLanguage["Edit"]}
                                            </button>
                                            <button className="smallGreen" onClick={() => { submitButtonHandler(claim.id) }}>
                                                {!pageLanguage ? "" : pageLanguage["Submit"]}
                                            </button>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                    <button className="smallGreen" id="submitAll" type="submit" onClick={submitAllButtonHandler}>
                        {!pageLanguage ? "" : pageLanguage["Submit All"]}
                    </button>
                </div>
            )}
        </>
    );
}

export default UnsubmittedClaims;