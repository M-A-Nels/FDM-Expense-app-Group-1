import './styles/App.css';
import './styles/Claims.css';
import menuIcon from './images/menu.png';
import axios from "axios";
import {useEffect, useRef, useState} from "react";


function SubmittedClaims({ids,colourMode, navPage, pageLanguage}) {

    const [claims, setClaims] = useState([]);
    const [sortOption, setSortOption] = useState("Recent");
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [showDetails, setShowDetails] = useState(null);
    const img = useRef(null);

    useEffect(() => {
        setClaims([]);
        setSortOption("Recent");
        setDropdownOpen(false);
        setShowDetails(null);
        img.current = null;
    }, [navPage]);

    useEffect(() => {
        getSortedSubmittedClaims(null, "recent")
        setTimeout(() => {
            getSortedSubmittedClaims(null, "recent")
        },300)
    }, [,navPage]);

    useEffect(() => {
        setSortOption(!pageLanguage ? "" : pageLanguage["Recent"]);
    },[,pageLanguage]);

    const getSortedSubmittedClaims = (e,sort) => {
        axios.post("http://localhost:8000/api/sortSubmittedClaims/", {
            id: ids,
            sort: sort,
        }).then((response) => {
            setClaims(response.data);
            if (sort === "recent") {
                setSortOption(pageLanguage["Recent"]);
            } else if (sort === "name") {
                setSortOption(pageLanguage["Name"]);
            } else if (sort === "type") {
                setSortOption(pageLanguage["Type"]);
            }
            setDropdownOpen(false);
        }).catch((error) => {console.log(error)});
        setShowDetails(null);
    }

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
            setShowDetails(null)
        }
    };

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

    useEffect(() => {
        console.log(img.current + " CURRENT IMG")
    }, [img.current]);


    return (
        <>
            <h2>{!pageLanguage ? "" : pageLanguage["Submitted Claims"]}</h2>
            <div className={`sort-dropdown ${dropdownOpen ? "open" : ""}`} ref={dropdownRef}>
                <button onClick={() => setDropdownOpen(!dropdownOpen)}>
                    {sortOption}
                    <svg className={`arrow ${dropdownOpen ? "rotated" : ""}`} width="14" height="14" viewBox="0 0 24 24">
                        <path d="M7 10l5 5 5-5z" fill="currentColor" />
                    </svg>
                </button>
                {dropdownOpen && (
                    <ul className="sort-dropdown-menu">
                        <li onClick={(e) => getSortedSubmittedClaims(e, "recent")}>{!pageLanguage ? "" : pageLanguage["Recent"]}</li>
                        <li onClick={(e) => getSortedSubmittedClaims(e, "name")}>{!pageLanguage ? "" : pageLanguage["Name"]}</li>
                        <li onClick={(e) => getSortedSubmittedClaims(e, "type")}>{!pageLanguage ? "" : pageLanguage["Type"]}</li>
                    </ul>
                )}
            </div>
            {claims.length === 0 ? (
                <div className="no-claims">
                    <h3>{!pageLanguage ? "" : pageLanguage["No claims"]}</h3>
                </div>
            ) : (
                <div className="claim-list">
                    {claims.map((claim,index) => {
                        const approved = claim.claim_status === "finance_approved";
                        const rejected = claim.claim_status === "rejected";
                        const claim_status = claim.claim_status.replace(/_/g, " ");
                        return (
                        <div
                            className={`claim-box ${approved ? "approved-box" : rejected ? "rejected-box" : ""}`}
                            onClick={() => displayEvidence(index, claim.id)} key={index}>
                            <div className="col-one">
                                <div className="claim-title">
                                    <h3 className={approved ? "approved" : rejected ? "rejected" : ""}>
                                        {claim.title}
                                    </h3>
                                    <span className={claim.status === "pending" ? "" : rejected ? "rejected" : "approved"}>
                                        {claim_status}
                                    </span>
                                </div>
                                <p>{`${claim.vendor} (${claim.claim_type})`}</p>
                            </div>
                            <div className="col-two submitted">
                                {approved ? (
                                    <div className="approved">
                                        <h3>{!pageLanguage ? "" : pageLanguage["Reimbursed"]}</h3>
                                        <p>{`${claim.currency} ${claim.reimbursement_amount} / ${claim.amount}`}</p>
                                    </div>
                                ) : (
                                <div>
                                    <h3>{!pageLanguage ? "" : pageLanguage["Total"]}</h3>
                                    <p>{claim.currency} {claim.amount}</p>
                                </div>
                             )}
                                <div>
                                    <h3>{!pageLanguage ? "" : pageLanguage["Date"]}</h3>
                                    <p>{new Date(claim.date).toLocaleDateString("en-GB")}</p>
                                </div>
                            </div>
                            {showDetails === index && (
                                <div className="details">
                                    <div className="description">
                                        <h3>{!pageLanguage ? "" : pageLanguage["Description"]}</h3>
                                        <p>{claim.claim_desc}</p>
                                    </div>
                                    {img.current ?
                                        <img src={img.current} alt={`${!pageLanguage ? "" : pageLanguage["Evidence"]} ${claim.id}`} />
                                        :
                                        <img src={menuIcon} alt={`${!pageLanguage ? "" : pageLanguage["Evidence"]} ${claim.id}`} />
                                    }

                                    <div className="rejectionReason">
                                        {rejected && (
                                            <>
                                                <h3>{!pageLanguage ? "" : pageLanguage["Reason for Rejection"]}</h3>
                                                <p>{claim.rejection_reason}</p>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        );
                    })}
                </div>
            )}
        </>
    );
}

export default SubmittedClaims;