import './styles/App.css';
import './styles/Claims.css';
import axios from "axios";
import {useEffect, useRef, useState} from "react";


function UnsubmittedClaims({userData,colourMode,setNavPage,setClaimIdForEdit}) {
    const [unsubmittedClaims, setUnsubmittedClaims] = useState([]);
    const [sortOption, setSortOption] = useState("Recent");
    const [expand, setExpand] = useState([]);
    const [showEvidence, setShowEvidence] = useState(null);
    const [img, setImg] = useState(null);
    const dropdownRef = useRef(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const getUnsubmittedClaims = (e) => {
        axios.post("http://localhost:8000/api/unsubmittedClaims", {
            id: userData.id,
        }).then((response) => {
            setUnsubmittedClaims(response.data);
            setSortOption(e.target.innerText); // vera was this you or me?
            setExpand(new Array(unsubmittedClaims.length).fill(false));
            setShowEvidence(null);
        }).catch((error) => {console.log(error)});
    }

    useEffect(() => {
        getUnsubmittedClaims();
    }, []);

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

    // test data ----------------

    unsubmittedClaims[0] = {
        id: "1",
        vendor: "British Airways",
        title: "Business Trip to London",
        type: "Travel",
        date: "01/03/2025",
        description: "Flight and accommodation expenses for a client meeting in London.",
        amount: "450.00",
        currency: "$",
    };

    unsubmittedClaims[1] = {
        id: "2",
        vendor: "Office Depot",
        title: "Office Supplies",
        type: "Office Expense",
        date: "05/03/2025",
        description: "Purchased office stationery including pens, notebooks, and printer ink.",
        amount: "75.50",
        currency: "$",
    };

    unsubmittedClaims[2] = {
        id: "3",
        vendor: "Tech Conference Inc.",
        title: "Conference Ticket",
        type: "Professional Development",
        date: "25/02/2025",
        description: "Attended a tech conference to enhance skills and network with professionals.",
        amount: "300.00",
        currency: "£",
    };

    // Test data end ----------------

    const displayEvidence = async (index, claimId) => {
        if (showEvidence !== index) {
            let imageUrl = `images/temp/evidence${index}.jpg`;
            try {
                imageUrl = await getImage(claimId);
            } catch (error) {
                console.error("Error fetching image:", error);
            }
            setImg(imageUrl);
            setShowEvidence(index);
        }
        else {
            setShowEvidence(null);
        }
    };

    const getSortedClaims = (e) => {
        axios.post("http://localhost:8000/api/sortUnsubmittedClaims", {
            id: userData.id,
            sort: e.target.value,
        }).then((response) => {
            setUnsubmittedClaims(response.data);
        }).catch((error) => {console.log(error)});
    }

    const getImage = async (claimId) => {
        try {
            const response = await axios.get("http://localhost:8000/api/getImage", {
                responseType: "blob",
                params: { id: claimId }
            });
            return URL.createObjectURL(response.data);
        } catch (error) {
            console.error("Error fetching image:", error);
            return null;
        }
    };

    const editButtonHandler = (id) => {
        setClaimIdForEdit(id);
        setNavPage(2)
    }

    const deleteButtonHandler = (claimId) => {
        axios.post("http://localhost:8000/api/deleteUnsubmittedClaim", {
            id: claimId,
        }).then(() => {
            getUnsubmittedClaims();
        }).catch((error) => {console.log(error)});
    }

    const submitButtonHandler = (claimId) => {
        axios.post("http://localhost:8000/api/submitClaim", {
            id: claimId,
        }).then(() => {
            getUnsubmittedClaims();
        }).catch((error) => {console.log(error)});
    }

    const addClaimImages = async (claimId, proofFile) => {
            try {
                const formData = new FormData();
                formData.append("claim_id", claimId);
                formData.append("proof", proofFile);
        
                const response = await axios.post("http://localhost:8000/api/addClaimImages", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
        
                console.log("Image uploaded successfully:", response.data.message);
            } catch (error) {
                console.error("Error uploading image:", error.response?.data || error.message);
            }
    };

    const handleFileUpload = (claimId, file) => {
        addClaimImages(claimId, file);
    };

    return (
        <>
            <h2>Unsubmitted Claims:</h2>
            <div className={`sort-dropdown ${dropdownOpen ? "open" : ""}` } ref={dropdownRef}>
                <button onClick={() => setDropdownOpen(!dropdownOpen)}>
                    {sortOption}
                    <svg className={`arrow ${dropdownOpen ? "rotated" : ""}`} width="14" height="14" viewBox="0 0 24 24">
                        <path d="M7 10l5 5 5-5z" fill="currentColor" />
                    </svg>
                </button>
                {dropdownOpen && (
                    <ul className="sort-dropdown-menu">
                        <li onClick={(e) => getSortedClaims(e, "recent")}>Recent</li>
                        <li onClick={(e) => getSortedClaims(e, "name")}>Name</li>
                        <li onClick={(e) => getSortedClaims(e, "type")}>Type</li>
                    </ul>
                )}
            </div>
            <div className="claim-list">
                {unsubmittedClaims.map((claim,index) => {
                    return (
                        <div className="claim-box" >
                            <div className="col-one" onClick={() => displayEvidence(index, claim.id)} key={index}>
                                <h3>{claim.title}</h3>
                                <p>{claim.vendor}</p>
                                <p>{claim.type}</p>
                                <p>{claim.description}</p>
                            </div>
                            <div className="col-two" onClick={() => displayEvidence(index, claim.id)} key={index}>
                                <div>
                                    <h3>Total</h3>
                                    <p>{claim.currency}{claim.amount}</p>
                                </div>
                                <div>
                                    <h3>Date</h3>
                                    <p>{claim.date}</p>
                                </div>
                            </div>
                            <div className="actionButtons">
                                <button className="edit" onClick={() => {submitButtonHandler(claim.id)}}>
                                    submit
                                </button>
                                <button className="edit" onClick={() => {editButtonHandler(claim.id)}}>
                                    Edit
                                </button>
                                <button className="delete" onClick={() => {deleteButtonHandler(claim.id)}}>
                                    Delete
                                </button>
                            </div>
                            {showEvidence === index && (
                                <div>
                                    <p>Evidence:</p>
                                    <img src={img} alt={`Evidence ${claim.id}`} />
                                </div>
                            )}

                            {/* File input for uploading images */}
                            <div>
                                <label>Upload Evidence:</label>
                                <input
                                    type="file"
                                    onChange={(e) => handleFileUpload(claim.id, e.target.files[0])}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </>
    );
}

export default UnsubmittedClaims;