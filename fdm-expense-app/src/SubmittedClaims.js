import './styles/App.css';
import './styles/Claims.css';
import axios from "axios";
import {useEffect, useRef, useState} from "react";


function SubmittedClaims({ids,colourMode, role, approvable}) {

    const [claims, setClaims] = useState([]);
    const [sortOption, setSortOption] = useState("Recent");
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [showEvidence, setShowEvidence] = useState(null);
    const [img, setImg] = useState(null);
    const [amountType, setAmountType] = useState("full");
    const [customAmount, setCustomAmount] = useState("");
    const [rejectionReason, setRejectionReason] = useState("");
    const [selectedAction, setSelectedAction] = useState(null); // index approve/reject

    const getSubmittedClaims = (link) => {
        axios.post(link, {
            id: ids
        }).then((response) => {
            setClaims(response.data);
        }).catch((error) => {console.log(error)});

        setShowEvidence(null);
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
            link = "http://localhost:8000/api/sortSubmittedClaims";
        }
        axios.get(link, {
            id: ids,
            sort: e.target.value,
        }).then((response) => {
            setClaims(response.data);
            setSortOption(e.target.innerText);
            setDropdownOpen(false);
        }).catch((error) => {console.log(error)});
    }

    useEffect(() => {
        const fetchClaims = async () => {
            if (role === 'finance') {
                const claims = await fetchFinanceClaims(ids);
                setClaims(claims);
            } else {
                getSubmittedClaims("http://localhost:8000/api/submittedClaims");
            }
        };
    
        fetchClaims();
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

    // Test data  ------------------------

    claims[0] = {
        id: "1",
        vendor: "British Airways",
        title: "Business Trip to London",
        type: "Travel",
        date: "01/03/2025",
        description: "Flight and accommodation expenses for a client meeting in London.",
        amount: "450.00",
        reimbursed: "0.00",
        status: "Manager Approved",
        currency: "£",
        employee_name: "John Doe",
    };

    claims[1] = {
        id: "2",
        vendor: "Office Depot",
        title: "Office Supplies",
        type: "Office Expense",
        date: "05/03/2025",
        description: "Purchased office stationery including pens, notebooks, and printer ink.",
        amount: "75.50",
        reimbursed: "0.00",
        status: "Pending",
        currency: "£",
        employee_name: "John Doe",
    };

    claims[2] = {
        id: "3",
        vendor: "Tech Conference Inc.",
        title: "Conference Ticket",
        type: "Professional Development",
        date: "25/02/2025",
        description: "Attended a tech conference to enhance skills and network with professionals.",
        amount: "300.00",
        reimbursed: "150.00",
        status: "Finance Approved",
        currency: "£",
        employee_name: "John Doe",
    };

    // Test data end -------------------

    const managerApproved = async (claimId) => {
        try {
            await axios.post("http://localhost:8000/api/managerApproved", {
                claimId: claimId
            });
            console.log(`Manager approved claim ${claimId}`);
            getSubmittedClaims("http://localhost:8000/api/submittedClaims");
        } catch (error) {
            console.error("Error approving claim by manager:", error);
        }
    };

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
            setImg(imageUrl);
            setShowEvidence(index);
        }
        else {
            setShowEvidence(null)
        }
    };

    // const addClaimImages = async (claimId, proofFile) => {
    //     try {
    //         const formData = new FormData();
    //         formData.append("claim_id", claimId);
    //         formData.append("proof", proofFile);
    
    //         const response = await axios.post("http://localhost:8000/api/addClaimImages", formData, {
    //             headers: { "Content-Type": "multipart/form-data" },
    //         });
    
    //         console.log("Image uploaded successfully:", response.data.message);
    //     } catch (error) {
    //         console.error("Error uploading image:", error.response?.data || error.message);
    //     }
    // };

    const fetchFinanceClaims = async (financeId) => {
        try {
            const response = await axios.post("http://localhost:8000/api/financeClaims", { financeId });
            console.log("Finance Claims:", response.data);
            return response.data; // Return the claims list
        } catch (error) {
            console.error("Error fetching finance claims:", error.response?.data || error.message);
            return [];
        }
    };

    const sortFinanceClaims = async (financeId, sortType) => {
        try {
            const response = await axios.post("http://localhost:8000/api/sortClaimsFinance", { financeId, sortType });
            console.log("Sorted Claims:", response.data);
            return response.data; // Return the sorted claims list
        } catch (error) {
            console.error("Error sorting finance claims:", error.response?.data || error.message);
            return [];
        }
    };

    const getImage = async (claimId) => {
        try {
            const response = await axios.get("http://localhost:8000/api/getImage", {
                responseType: "blob",
                params: { claimIdid: claimId }
            });
            return response.data.image_url;
        } catch (error) {
            console.error("Error fetching image:", error);
            return null;
        }
    };

    const financeApproved = async (claimId, index) => {
        let am = amountType === 'custom' ? customAmount : 'full';
    
        try {
            await axios.post("http://localhost:8000/api/financeApproved", {
                claimId: claimId,
                amount: am,
            });
            console.log(`Finance approved claim ${claimId} with amount: ${am}`);
            getSubmittedClaims("http://localhost:8000/api/financeClaims");
        } catch (error) {
            console.error("Error approving claim by finance:", error);
        } finally {
            setSelectedAction(null);
        }
    };

    const rejectClaim = (claimId, index) => {
        axios.post("http://localhost:8000/api/rejectClaim", {
            claimId: claimId,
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
        setSelectedAction(null);
        setRejectionReason("");
    }

    const approveButtonHandler = (index, e) => {
        console.log(`approve claim ${claims[index].id}`);
        setSelectedAction({index, action: "approve"});

        if (role === "manager") {
            managerApproved(claims[index].id);
        }
    };

    const rejectButtonHandler = (index) => {
        console.log(`reject claim ${claims[index].id}`);
        setSelectedAction({index, action: "reject"});
    };

    // const handleFileUpload = (claimId, file) => {
    //     addClaimImages(claimId, file);
    // };

    const handleSortClaims = async (e) => {
        if (role === 'finance') {
            const sortedClaims = await sortFinanceClaims(ids, e.target.value);
            setClaims(sortedClaims);
        } else {
            getSortedClaims(e);
        }
    };

    return (
        <>
            <h2>Submitted Claims</h2>
            <div className={`sort-dropdown ${dropdownOpen ? "open" : ""}` } ref={dropdownRef}>
                <button onClick={() => setDropdownOpen(!dropdownOpen)}>
                    {sortOption}
                    <svg className={`arrow ${dropdownOpen ? "rotated" : ""}`} width="14" height="14" viewBox="0 0 24 24">
                        <path d="M7 10l5 5 5-5z" fill="currentColor" />
                    </svg>
                </button>
                {dropdownOpen && (
                    <ul className="sort-dropdown-menu">
                        <li onClick={(e) => handleSortClaims(e, "recent")}>Recent</li>
                        <li onClick={(e) => handleSortClaims(e, "name")}>Name</li>
                        <li onClick={(e) => handleSortClaims(e, "type")}>Type</li>
                    </ul>
                )}
            </div>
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
                                {selectedAction.action === "approve" ? (
                                    role === "finance" && (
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
                                            <button onClick={() => financeApproved(claims[index].id, index)}>Send</button>
                                        </>
                                    )
                                ) : (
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
                                <img src={img} alt={`Evidence ${claim.id}`} />

                            </div>
                        )}
                    </div>
                ))}
            </div>
        </>
    );
}

export default SubmittedClaims;