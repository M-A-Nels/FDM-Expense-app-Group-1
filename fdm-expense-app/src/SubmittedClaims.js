import './styles/App.css';
import './styles/Claims.css';
import axios from "axios";
import {useEffect, useRef, useState} from "react";


function SubmittedClaims({ids,colourMode, role}) {

    const [claims, setClaims] = useState([]);
    const [sortOption, setSortOption] = useState("Recent");
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [formOpen, setformOpen] = useState(null);
    const [clickedApproved, setClickedApproved] = useState(null);
    const [showEvidence, setShowEvidence] = useState(null);
    const [img, setImg] = useState(null);
    const [amountType, setAmountType] = useState("full");
    const [customAmount, setCustomAmount] = useState("");
    const [rejectionReason, setRejectionReason] = useState("");
    const [hiddenApproveIndex, setHiddenApproveIndex] = useState(null);
    const [hiddenRejectIndex, setHiddenRejectIndex] = useState(null);

    const getSubmittedClaims = (link) => {
        axios.post(link, {
            id: ids
        }).then((response) => {
            setClaims(response.data);
        }).catch((error) => {console.log(error)});
    }

    useEffect(() => {
        if (role === 'finance') {
            getSubmittedClaims("http://localhost:8000/api/financeClaims"); // we assume that ids, is a string of the finance team's id
        } else {
            getSubmittedClaims("http://localhost:8000/api/submittedClaims"); // ids is an array, so employee would have an array of size 1 where for managers its an array of many string ids
        }
    },[])

    const getSortedClaims = (e) => {
        let link = ""
        if (role === 'finance') {
            link = "http://localhost:8000/api/sortClaimsFinance";
        }
        else {
            link = "http://localhost:8000/api/sortClaims";
        }
        axios.post(link, {
            id: ids,
            sort: e.target.value,
        }).then((response) => {
            setClaims(response.data);
            setSortOption(e.target.innerText);
            setIsOpen(false);
        }).catch((error) => {console.log(error)});
    }

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
    
        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
    
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    // Test data  ------------------------

    claims[0] = {
        id: "1",
        employee_name: "John Doe",
        title: "Business Trip to London",
        type: "Travel",
        date: "2024-03-01",
        description: "Flight and accommodation expenses for a client meeting in London.",
        amount: "450.00",
        reimbursed: "0.00",
        status: "Manager Approved"
    };
    
    claims[1] = {
        id: "2",
        employee_name: "Jane Smith",
        title: "Office Supplies",
        type: "Office Expense",
        date: "2024-03-05",
        description: "Purchased office stationery including pens, notebooks, and printer ink.",
        amount: "75.50",
        reimbursed: "0.00",
        status: "Pending"
    };
    
    claims[2] = {
        id: "3",
        employee_name: "Mike Johnson",
        title: "Conference Ticket",
        type: "Professional Development",
        date: "2024-02-25",
        description: "Attended a tech conference to enhance skills and network with professionals.",
        amount: "300.00",
        reimbursed: "150.00",
        status: "Finance Approved"
    };

    // Test data end -------------------

    const managerApproved = (claimId) => {
        console.log(`approve claim ${claimId}`);
        axios.post("http://localhost:8000/api/managerApproved", {
            id: claimId
        }).then(() => {
            getSubmittedClaims("http://localhost:8000/api/submittedClaims");
        }).catch((error) => {console.log(error)});
    }

    const displayEvidence = async (index, claimId) => {
        setHiddenApproveIndex(prevIndex => (prevIndex === index ? prevIndex : null));
        setHiddenRejectIndex(prevIndex => (prevIndex === index ? prevIndex : null));
        setformOpen(prevIndex => (prevIndex === index ? index: null));
        setClickedApproved(prevIndex => (prevIndex === index ? index : null));
        if (showEvidence !== index) {
            console.log(`display evidence for claim ${claimId}`);
            let imageUrl = `images/temp/evidence${index}.jpg`;
            try {
                imageUrl = await getImage(claimId);
            } catch (error) {
                console.error("Error fetching image:", error);
            }
            setImg(imageUrl);
            setShowEvidence(index);
        }
    };

    const getImage = async (claimId) => {
        console.log(`fetching image for claim ${claimId}`);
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

    const financeApproved = (claimId, index) => {
        console.log(`approve claim ${claimId}`);
        let am = 'full';
        if (amountType === 'custom') {
            am = customAmount;
        }
        axios.post("http://localhost:8000/api/financeApproved", {
            id: claimId,
            amount: am,
        }).then(() => {
            getSubmittedClaims("http://localhost:8000/api/financeClaims");
        }).catch((error) => {console.log(error)});

        console.log(`approve claim ${claimId} with amount: ${am}`);
        setformOpen(null);
        setCustomAmount("");
        setAmountType("full");
    }

    const rejectClaim = (claimId, index) => {
        axios.post("http://localhost:8000/api/rejectClaim", {
            id: claimId,
            reason: rejectionReason
        }).then(() => {
            if (role === "finance") {
                getSubmittedClaims("http://localhost:8000/api/financeClaims");
            }
            else {
                getSubmittedClaims("http://localhost:8000/api/submittedClaims");
            }
        }).catch((error) => {console.log(error)});

        console.log(`reject claim ${claimId} with reason: ${rejectionReason[claimId]}`);
        setformOpen(null);
        setHiddenRejectIndex(null);
        setRejectionReason("");
    }

    const approveButtonHandler = (index, e) => {
        console.log(`approve claim ${claims[index].id}`);
        setHiddenApproveIndex(null);
        setClickedApproved(index);
        setHiddenRejectIndex(null);

        if (role === "finance") {
            setformOpen(index);
        } else {
            managerApproved(claims[index].id);
        }
    };

    const rejectButtonHandler = (index) => {
        console.log(`reject claim ${claims[index].id}`);
        setformOpen(index);
        setHiddenApproveIndex(null);
        setHiddenRejectIndex(index);
    };

    return (
        <>
            <h2>Submitted Claims</h2>
            <div className={`sort-dropdown ${isOpen ? "open" : ""}` } ref={dropdownRef}>
                <button onClick={() => setIsOpen(!isOpen)}>
                    {sortOption}
                    <svg className={`arrow ${isOpen ? "rotated" : ""}`} width="14" height="14" viewBox="0 0 24 24">
                        <path d="M7 10l5 5 5-5z" fill="currentColor" />
                    </svg>
                </button>
                {isOpen && (
                    <ul className="sort-dropdown-menu">
                        <li onClick={(e) => getSortedClaims(e, "recent")}>Recent</li>
                        <li onClick={(e) => getSortedClaims(e, "name")}>Name</li>
                        <li onClick={(e) => getSortedClaims(e, "type")}>Type</li>
                    </ul>
                )}
            </div>
            <div className="claim-list">
                {claims.map((claim,index) => (
                    <div key={claim.id}>
                        <div className="claim-box" onClick={() => displayEvidence(index, claim.id)} key={index}>
                            <div className="col-one">
                                <h3>{claim.title}</h3>
                                <p>{claim.description}</p>
                            </div>
                            <div className="col-two">
                                <div>
                                    <h3>Total</h3>
                                    <p>£{claim.amount}</p>
                                </div>
                                <div>
                                    <h3>Reimbursed</h3>
                                    <p>£{claim.reimbursed}</p>
                                </div>
                                <div>
                                    <h3>Status</h3>
                                    <p>{claim.status}</p>
                                </div>
                            </div>
                            {(role === "manager" || role === "finance") && (
                                <div>
                                    {(hiddenApproveIndex !== index) && (
                                        <button className="approve" onClick={(e) => approveButtonHandler(index, e)}>
                                            Approve
                                        </button>
                                    )}

                                    {(hiddenRejectIndex !== index) && (
                                        <button onClick={() => rejectButtonHandler(index)}>Reject</button>
                                    )}
                                </div>
                            )}
                        </div>
                        {showEvidence === index && (
                            <div>
                                <p>Evidence:</p>
                                <img src={img} alt={`Evidence ${claim.id}`} />
                            </div>
                        )}
                        {formOpen === index && showEvidence == index && (
                            <div className="form-box">
                                {clickedApproved === index ? (
                                    <>
                                        {formOpen === index && clickedApproved === index && role === "finance" && (
                                            <>
                                                <label>Amount to be reimbursed:</label>
                                                <select onChange={(e) => setAmountType(e.target.value)} value={amountType}>
                                                    <option value="full">Full</option>
                                                    <option value="custom">Custom:</option>
                                                </select>
                                                {amountType === "custom" && (
                                                    <input
                                                        type="number"
                                                        value={customAmount}
                                                        onChange={(e) => setCustomAmount(e.target.value)}
                                                        placeholder="Enter amount"
                                                    />
                                                )}
                                                <button onClick={() => {financeApproved(claims[index].id, index)}}>Send</button>
                                            </>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <label>Reason for Rejection:</label>
                                        <textarea
                                            value={rejectionReason[claim.id] || ""}
                                            onChange={(e) =>
                                                setRejectionReason(prevState => ({ ...prevState, [claim.id]: e.target.value }))
                                            }
                                            placeholder="Enter reason..."
                                        />
                                        <button onClick={() => rejectClaim(claim.id, index)}>Send</button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </>
    );
}

export default SubmittedClaims;