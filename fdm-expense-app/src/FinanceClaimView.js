import './styles/App.css';
import './styles/Claims.css';
import './styles/Buttons.css';
import './styles/ManageClaims.css';
import './styles/PopUp.css'
import axios from "axios";
import {useEffect, useRef, useState} from "react";
import menuIcon from "./images/menu.png";
import Modal from "react-modal";


function FinanceClaimView({ids,colourMode, approvable, navPage, pageLanguage}) {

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
        setTimeout(() => {
            getSortedFinanceClaims(null, "recent");
        },300)
    }, [,navPage]);

    useEffect(() => {
        setSortOption(!pageLanguage ? "" : pageLanguage["Recent"]);
    },[,pageLanguage]);

    const getSortedFinanceClaims = (e,sort) => {
        axios.post("http://localhost:8000/api/sortClaimsFinance/", {
            id: ids,
            sort: sort,
        }).then((response) => {
            setClaims(response.data);
            setDropdownOpen(false);
            if (sort === "recent") {
                setSortOption(pageLanguage["Recent"]);
            } else if (sort === "name") {
                setSortOption(pageLanguage["Name"]);
            } else if (sort === "type") {
                setSortOption(pageLanguage["Type"]);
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
            top: '50%',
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

    const changeReimbursmentAmount = (value) => {
        value*=100;
        value = Math.round(value);
        value/=100;
        setCustomAmount(value);
    }

    return (
        <>
            <h2>{!pageLanguage ? "" : pageLanguage["Manager Approved Claims"]}</h2>
            <div className={`sort-dropdown ${dropdownOpen ? "open" : ""}`} ref={dropdownRef}>
                <button onClick={() => setDropdownOpen(!dropdownOpen)}>
                    {sortOption}
                    <svg className={`arrow ${dropdownOpen ? "rotated" : ""}`} width="14" height="14" viewBox="0 0 24 24">
                        <path d="M7 10l5 5 5-5z" fill="currentColor" />
                    </svg>
                </button>
                {dropdownOpen && (
                    <ul className="sort-dropdown-menu">
                        <li onClick={(e) => getSortedFinanceClaims(e, "recent")}>{!pageLanguage ? "" : pageLanguage["Recent"]}</li>
                        <li onClick={(e) => getSortedFinanceClaims(e, "name")}>{!pageLanguage ? "" : pageLanguage["Name"]}</li>
                        <li onClick={(e) => getSortedFinanceClaims(e, "type")}>{!pageLanguage ? "" : pageLanguage["Type"]}</li>
                    </ul>
                )}
            </div>
            {claims.length === 0 ? (
                <div className="no-claims">
                    <h3>{!pageLanguage ? "" : pageLanguage["No claims"]}</h3>
                </div>
            ) : (
                <div className="claim-list">
                    {claims.map((claim, index) => (
                        <div key={index}>
                            <div className="claim-box" onClick={() => displayEvidence(index, claim.id)}>
                                <div className="col-one">
                                    <h3>
                                        {`${claim.title} [${claim.claim_status}]`}
                                    </h3>
                                    <p>{`${claim.vendor} (${claim.claim_type})`}</p>
                                    <p>{!pageLanguage ? "" : pageLanguage["employee"]}: {claim.employee_name}</p>
                                </div>
                                <div className="col-two">
                                    <div>
                                        <h3>{!pageLanguage ? "" : pageLanguage["Total"]}</h3>
                                        <p>{claim.currency} {claim.amount}</p>
                                    </div>
                                    <div>
                                        <h3>{!pageLanguage ? "" : pageLanguage["Date"]}</h3>
                                        <p>{new Date(claim.date).toLocaleDateString("en-GB")}</p>
                                    </div>
                                </div>
                                {showEvidence === index && (
                                    <div className="details">
                                        <div className="description">
                                            <h3>{!pageLanguage ? "" : pageLanguage["Description"]}</h3>
                                            <p>{claim.claim_desc}</p>
                                        </div>
                                        {img.current ?
                                            <img src={img.current} alt={`Evidence ${claim.id}`} />
                                            :
                                            <img src={menuIcon} alt={`Evidence ${claim.id}`} />
                                        }
                                    </div>
                                )}
                                <div className="actionButtons">
                                    <button
                                        className={"button-temp smallRed"}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            rejectButtonHandler(index)}}>
                                        {!pageLanguage ? "" : pageLanguage["Reject"]}
                                    </button>
                                    <button
                                        className="approve button-temp smallGreen"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            approveButtonHandler(index)}}>
                                        {!pageLanguage ? "" : pageLanguage["Approve"]}
                                    </button>
                                </div>
                            </div>
                            <Modal isOpen={(selectedAction.index === index && selectedAction.action === "approve")} onRequestClose={() => setSelectedAction({ index: null, action: null })} contentLabel="Log out pop up" style={rejectPopupStyle}>
                                <div className="popup-box approve-amount">
                                    <label className="popup-txt">{!pageLanguage ? "" : pageLanguage["Amount to be reimbursed"]}:</label>
                                    <select onChange={(e) => setAmountType(e.target.value)} value={amountType}>
                                        <option value="full">{!pageLanguage ? "" : pageLanguage["Full"]}</option>
                                        <option value="custom">{!pageLanguage ? "" : pageLanguage["Custom"]}:</option>
                                    </select>
                                    {amountType === "custom" && (
                                        <>
                                            <label className="popup-txt currency">
                                                {`Total: ${claims[index].currency} ${claims[index].amount}`}
                                            </label>
                                            <input
                                                min="0" step="0.01"
                                                type="number"
                                                value={customAmount}
                                                onChange={(e) => changeReimbursmentAmount(e.target.value)}
                                                placeholder={!pageLanguage ? "" : pageLanguage["Enter amount"]}
                                            />
                                        </>
                                    )}
                                    <button onClick={() => financeApproved(claims[index].id, index)}>{!pageLanguage ? "" : pageLanguage["Send"]}</button>
                                </div>
                            </Modal>
                            <Modal isOpen={(selectedAction.index === index && selectedAction.action === "reject")} onRequestClose={() => setSelectedAction({ index: null, action: null })} contentLabel="Log out pop up" style={rejectPopupStyle}>
                                <div className="popup-box">
                                    <div className="popup-header">
                                        <label className="popup-txt">{!pageLanguage ? "" : pageLanguage["Reason for Rejection"]}:</label>
                                        <button onClick={() => rejectClaim(claim.id, index)}>{!pageLanguage ? "" : pageLanguage["Send"]}</button>
                                    </div>
                                    <textarea
                                        value={rejectionReason}
                                        onChange={(e) => setRejectionReason(e.target.value)}
                                        placeholder={!pageLanguage ? "" : pageLanguage["Enter reason..."]}
                                    />
                                </div>
                            </Modal>
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}

export default FinanceClaimView;