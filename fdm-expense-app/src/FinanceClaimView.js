import './styles/App.css';
import './styles/Claims.css';
import axios from "axios";
import {useEffect, useRef, useState} from "react";
import menuIcon from "./images/menu.png";
import Modal from "react-modal";


function FinanceClaimView({ids,colourMode, approvable, navPage}) {

    const [claims, setClaims] = useState([]);
    const [sortOption, setSortOption] = useState("Recent");
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [showEvidence, setShowEvidence] = useState(null);
    const img = useRef(null);
    const [amountType, setAmountType] = useState("full");
    const [customAmount, setCustomAmount] = useState("");
    const [rejectionReason, setRejectionReason] = useState("");
    const [selectedAction, setSelectedAction] = useState({index:null, action: null}); // index approve/reject

    useEffect(() => {
        setClaims([]);
        setSortOption("Recent");
        setDropdownOpen(false);
        setShowEvidence(null);
        img.current = null;
        setAmountType("full");
        setCustomAmount("");
        setRejectionReason("");
        setSelectedAction({index:null, action: null});
    }, [navPage]);


    useEffect(() => {
        getSortedFinanceClaims(null, "recent");
    },[])

    const getSortedFinanceClaims = (e,sort) => {
        axios.post("http://localhost:8000/api/sortClaimsFinance/", {
            id: ids,
            sort: sort,
        }).then((response) => {
            setClaims(response.data);
            setDropdownOpen(false);
            if (sort === "recent") {
                setSortOption("Recent");
            } else if (sort === "name") {
                setSortOption("Name");
            } else if (sort === "type") {
                setSortOption("Type");
            }
        }).catch((error) => {console.log(error)});
        setShowEvidence(null);
        setSelectedAction({index:null, action: null});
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
        if (selectedAction && selectedAction.index !== index){
            setSelectedAction({index:null, action: null});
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

    const financeApproved = (claimId) => {
        let am = amountType === 'custom' ? customAmount : 'full';

        axios.post("http://localhost:8000/api/financeApproved/", {
            claimId: claimId,
            amount: am,
        }).then(() => {
            getSortedFinanceClaims(null, "recent")
        }).catch((error) => {console.log(error)});

        console.log(`finance approve claim ${claimId} with amount: ${am}`);
        setSelectedAction({index:null, action: null});
    }

    const rejectClaim = (claimId, index) => {
        axios.post("http://localhost:8000/api/rejectClaim/", {
            claimId: claimId,
            rejection_reason: rejectionReason
        }).then(() => {
            getSortedFinanceClaims(null, "recent")
        }).catch((error) => {console.log(error)});

        console.log(`reject claim ${claimId} with reason: ${rejectionReason[claimId]}`);
        setSelectedAction({index:null, action: null});
        setRejectionReason("");
    }

    const approveButtonHandler = (index, e) => {
        console.log(`approve claim ${claims[index].id}`);
        setSelectedAction({index, action: "approve"});
        //financeApproved(claims[index].id);
    };

    const rejectButtonHandler = (index) => {
        console.log(`reject claim ${claims[index].id}`);
        setSelectedAction({index, action: "reject"});
    };

    const rejectPopupStyle = {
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
            justifyItems: 'center',
        },
    };

    const changeReimbursmentAmount = (value) => {
        value*=100;
        value = Math.round(value);
        value/=100;
        setCustomAmount(value);
    }

    return (
        <>
            <h2>Manager Approved Claims</h2>
            <div className={`sort-dropdown ${dropdownOpen ? "open" : ""}` } ref={dropdownRef}>
                <button onClick={() => setDropdownOpen(!dropdownOpen)}>
                    {sortOption}
                    <svg className={`arrow ${dropdownOpen ? "rotated" : ""}`} width="14" height="14" viewBox="0 0 24 24">
                        <path d="M7 10l5 5 5-5z" fill="currentColor" />
                    </svg>
                </button>
                {dropdownOpen && (
                    <ul className="sort-dropdown-menu">
                        <li onClick={(e) => getSortedFinanceClaims(e, "recent")}>Recent</li>
                        <li onClick={(e) => getSortedFinanceClaims(e, "name")}>Name</li>
                        <li onClick={(e) => getSortedFinanceClaims(e, "type")}>Type</li>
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
                        <>
                            <div className="claim-box" onClick={() => displayEvidence(index, claim.id)} key={index}>
                                <div className="col-one">
                                    <h3>
                                        {`${claim.title} [${claim.claim_status}]`}
                                    </h3>
                                    <p>{`${claim.vendor} (${claim.claim_type})`}</p>
                                    <p>employee: {claim.employee_name}</p>
                                </div>
                                <div className="col-two">
                                    <div>
                                        <h3>Total</h3>
                                        <p>{claim.currency} {claim.amount}</p>
                                    </div>
                                    <div>
                                        <h3>Reimbursed</h3>
                                        <p>{claim.currency} {claim.claim_status === "finance_approved" ? claim.reimbursement_amount : '0.00'}</p>
                                    </div>
                                    <div>
                                        <h3>Date</h3>
                                        <p>{new Date(claim.date).toLocaleDateString("en-GB")}</p>
                                    </div>
                                </div>
                                {showEvidence === index && (
                                    <div className="details">
                                        <div className="description">
                                            <h3>Description</h3>
                                            <p>{claim.claim_desc}</p>
                                        </div>
                                        {img.current ?
                                            <img src={img.current} alt={`Evidence ${claim.id}`} />
                                            :
                                            <img src={menuIcon} alt={`Evidence ${claim.id}`} />
                                        }
                                    </div>
                                )}

                            </div>
                            <div className="actionButtons">
                                <button className="approve button-temp" onClick={() => approveButtonHandler(index)}>Approve</button>
                                <button className={"button-temp"} onClick={() => rejectButtonHandler(index)}>Reject</button>
                            </div>
                            <Modal isOpen={(selectedAction.index === index && selectedAction.action === "approve")} onRequestClose={() => setSelectedAction({index:null, action: null})} contentLabel="Log out pop up" style={rejectPopupStyle}>
                                <div className="form-box">
                                    <label>Amount to be reimbursed:</label>
                                    <select onChange={(e) => setAmountType(e.target.value)} value={amountType}>
                                        <option value="full">Full</option>
                                        <option value="custom">Custom:</option>
                                    </select>
                                    {amountType === "custom" && (
                                        <input
                                            min="0" step="0.01"
                                            type="number"
                                            value={customAmount}
                                            onChange={(e) => changeReimbursmentAmount(e.target.value)}
                                            placeholder="Enter amount"
                                        />
                                    )}
                                    <button onClick={() => financeApproved(claims[index].id, index)}>Send</button>
                                </div>
                            </Modal>
                            <Modal isOpen={(selectedAction.index === index && selectedAction.action === "reject")} onRequestClose={() => setSelectedAction({index:null, action: null})} contentLabel="Log out pop up" style={rejectPopupStyle}>
                                <div className="form-box">
                                    <label>Reason for Rejection:</label>
                                    <textarea
                                        value={rejectionReason}
                                        onChange={(e) => setRejectionReason(e.target.value)}
                                        placeholder="Enter reason..."
                                    />
                                    <button onClick={() => rejectClaim(claim.id, index)}>Send</button>
                                </div>
                            </Modal>
                        </>
                    ))}
                </div>
                )}
        </>
    );
}

export default FinanceClaimView;