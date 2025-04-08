import './styles/App.css';
import './styles/Claims.css';
import axios from "axios";
import {useEffect, useRef, useState} from "react";


function ManageClaims({ids,colourMode, approvable, navPage}) {

    const [claims, setClaims] = useState([]);
    const [sortOption, setSortOption] = useState("Recent");
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [showEvidence, setShowEvidence] = useState(null);
    const img = useRef(null);
    const [amountType, setAmountType] = useState("full");
    const [customAmount, setCustomAmount] = useState("");
    const [rejectionReason, setRejectionReason] = useState("");
    const [selectedAction, setSelectedAction] = useState(null); // index approve/reject

    useEffect(() => {
        setClaims([]);
        setSortOption("Recent");
        setDropdownOpen(false);
        setShowEvidence(null);
        img.current = null;
        setAmountType("full");
        setCustomAmount("");
        setRejectionReason("");
        setSelectedAction(null);
    }, [navPage]);

    useEffect(() => {
        getSortedManagerClaims(null,"recent");
    },[])

    const getSortedManagerClaims = (e,sort) => {
        axios.post('http://localhost:8000/api/sortManageSubmittedClaims/', {
            id: ids,
            sort: sort,
        }).then((response) => {
            setClaims(response.data);
            setDropdownOpen(false);
        }).catch((error) => {console.log(error)});
        setShowEvidence(null);
        setSelectedAction(null);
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

    const managerApproved = (claimId) => {
        console.log(`manager approve claim ${claimId}`);
        axios.post("http://localhost:8000/api/managerApproved/", {
            claimId: claimId
        }).then(() => {
            getSortedManagerClaims(null,"recent");
        }).catch((error) => {console.log(error)});
    }

    const displayEvidence = async (index, claimId) => {
        if (selectedAction && selectedAction.index !== index){
            setSelectedAction(null);
        }
        if (showEvidence !== index) {
            let imageUrl = `images/temp/evidence${index}.jpg`;
            try {
                imageUrl = await getImage(claimId);
            } catch (error) {
                console.error("Error fetching image:", error);
            }
            img.current = imageUrl;
            setShowEvidence(index);
        }
        else {
            setShowEvidence(null)
        }
    };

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

    const rejectClaim = (claimId, index) => {
        axios.post("http://localhost:8000/api/rejectClaim/", {
            claimId: claimId,
            reason: rejectionReason
        }).then(() => {
            getSortedManagerClaims(null,"recent");
        }).catch((error) => {console.log(error)});

        console.log(`reject claim ${claimId} with reason: ${rejectionReason[claimId]}`);
        setSelectedAction(null);
        setRejectionReason("");
    }

    const approveButtonHandler = (index, e) => {
        console.log(`approve claim ${claims[index].id}`);
        setSelectedAction({index, action: "approve"});
        managerApproved(claims[index].id);
    };

    const rejectButtonHandler = (index) => {
        console.log(`reject claim ${claims[index].id}`);
        setSelectedAction({index, action: "reject"});
    };

    return (
        <>
            <h2>Manage Employee claims</h2>
            <div className={`sort-dropdown ${dropdownOpen ? "open" : ""}` } ref={dropdownRef}>
                <button onClick={() => setDropdownOpen(!dropdownOpen)}>
                    {sortOption}
                    <svg className={`arrow ${dropdownOpen ? "rotated" : ""}`} width="14" height="14" viewBox="0 0 24 24">
                        <path d="M7 10l5 5 5-5z" fill="currentColor" />
                    </svg>
                </button>
                {dropdownOpen && (
                    <ul className="sort-dropdown-menu">
                        <li onClick={(e) => getSortedManagerClaims(e, "recent")}>Recent</li>
                        <li onClick={(e) => getSortedManagerClaims(e, "name")}>Name</li>
                        <li onClick={(e) => getSortedManagerClaims(e, "type")}>Type</li>
                    </ul>
                )}
            </div>
            {claims.length === 0 ? (
                <div className="no-claims">
                    <h3>No claims</h3>
                </div>
            ) : (
                <div className="claim-list">
                    {claims.map((claim,index) => (
                        <div className="claim-box" onClick={() => displayEvidence(index, claim.id)} key={index}>
                            <div className="col-one">
                                <h3>{claim.title}</h3>
                                <p>{claim.vendor}</p>
                                <h3>{claim.type}</h3>
                                <p>employee: {claim.employee_name}</p>
                            </div>
                            <div className="col-two">
                                <div>
                                    <h3>Total</h3>
                                    <p>{claim.currency}{claim.amount}</p>
                                </div>
                                <div>
                                    <h3>Reimbursed</h3>
                                    <p>£{claim.reimbursed}</p>
                                </div>
                                <div>
                                    <h3>Date</h3>
                                    <p>{claim.date}</p>
                                </div>
                                <div>
                                    <h3>Status</h3>
                                    <p>{claim.status}</p>
                                </div>
                            </div>
                            {(approvable) && (
                                <div className="actionButtons">
                                    {(!selectedAction || selectedAction.index !== index || selectedAction.action != "approve") && (
                                        <button className="approve" onClick={(e) => approveButtonHandler(index, e)}>
                                            Approve
                                        </button>
                                    )}

                                    {(!selectedAction || selectedAction.index !== index || selectedAction.action != "reject") && (
                                        <button onClick={() => rejectButtonHandler(index)}>Reject</button>
                                    )}
                                </div>
                            )}
                            {selectedAction?.index === index && (
                                <div className="form-box">
                                    {selectedAction.action !== "approve" && (
                                        <>
                                            <label>Reason for Rejection:</label>
                                            <textarea
                                                value={rejectionReason}
                                                onChange={(e) => setRejectionReason(e.target.value)}
                                                placeholder="Enter reason..."
                                            />
                                            <button onClick={() => rejectClaim(claim.id, index)}>Send</button>
                                        </>
                                    )}
                                </div>
                            )}
                            {showEvidence === index && (
                                <div>
                                    <p>{claim.description}</p>
                                    <p>Evidence:</p>
                                    <img src={img.current} alt={`Evidence ${claim.id}`} />

                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}

export default ManageClaims;