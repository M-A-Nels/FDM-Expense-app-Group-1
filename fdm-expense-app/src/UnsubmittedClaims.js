import './styles/App.css';
import './styles/Claims.css';
import './styles/Buttons.css';
import axios from "axios";
import menuIcon from './images/menu.png';
import {useEffect, useRef, useState} from "react";


function UnsubmittedClaims({userData,navPage,colourMode,setNavPage,setClaimIdForEdit}) {
    const [unsubmittedClaims, setUnsubmittedClaims] = useState([]);
    const [sortOption, setSortOption] = useState("Recent");
    const [expand, setExpand] = useState([]);
    const [showDetails, setShowDetails] = useState(null);
    const img = useRef(null);
    const dropdownRef = useRef(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    useEffect(() => {
        getSortedUnsubmittedClaims(null,"recent");
    }, [,navPage]);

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
        console.log("werguvbneuiofu8i")
        if (showDetails !== index) {
            console.log("showDetails", showDetails);
            let imageUrl = `images/temp/evidence${index}.jpg`;
            try {
                imageUrl = await getImage(claimId);
            } catch (error) {
                console.error("Error fetching image:", error);
            }
            img.current = imageUrl;
            setShowDetails(index);
        }
        else {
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
        }).catch((error) => {console.log(error)});
    }

    const getImage = async (claimId) => {
        try {
            const response = await axios.post("http://localhost:8000/api/getImage/", {
                responseType: "blob",
                params: { id: claimId }
            });
            return response.data.fileUrl.replace(/\\/g, '/');
        } catch (error) {
            console.error("Error fetching image:", error);
            return null;
        }
    };

    useEffect(() => {
        console.log(img.current + " CURRENT IMG")
    }, [img.current]);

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
                        <li onClick={(e) => getSortedUnsubmittedClaims(e, "recent")}>Recent</li>
                        <li onClick={(e) => getSortedUnsubmittedClaims(e, "name")}>Name</li>
                        <li onClick={(e) => getSortedUnsubmittedClaims(e, "type")}>Type</li>
                    </ul>
                )}
            </div>
            <div className="claim-list">
                {unsubmittedClaims.map((claim,index) => {
                    return (
                        <div className="claim-box" key={index}>
                            <div className="col-one" onClick={() => displayEvidence(index, claim.id)}>
                                <h3>{claim.title}</h3>
                                <p>{`${claim.vendor} (${claim.type})`}</p>
                            </div>
                            <div className="col-two" onClick={() => displayEvidence(index, claim.id)}>
                                <div>
                                    <h3>Total</h3>
                                    <p>{claim.currency} {claim.amount}</p>
                                </div>
                                <div>
                                    <h3>Date</h3>
                                    <p>{claim.date}NA/NA/NANA</p>
                                </div>
                            </div>
                            {showDetails === index && (
                                <div className="details">
                                    <div className="description">
                                        <h3>Description</h3>
                                        <p>{claim.description}</p>
                                    </div>
                                    <div>
                                        {/* <img src={img.current} alt={`Evidence ${claim.id}`} /> */}
                                        <img src={menuIcon} alt={`Evidence ${claim.id}`} />
                                    </div>
                                </div>
                            )}
                            <div className="actionButtons">
                                <button className="smallRed" onClick={() => {deleteButtonHandler(claim.id)}}>
                                    Delete
                                </button>
                                <button className="smallYellow" onClick={() => {editButtonHandler(claim.id)}}>
                                    Edit
                                </button>
                                <button className="smallGreen" onClick={() => {submitButtonHandler(claim.id)}}>
                                    Submit
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </>
    );
}

export default UnsubmittedClaims;