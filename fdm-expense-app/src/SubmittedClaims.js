import './App.css';
import axios from "axios";
import {useEffect, useRef, useState} from "react";


function SubmittedClaims({ids,colourMode, role}) {

    const [claims, setClaims] = useState([]);
    const [sortOption, setSortOption] = useState("Recent");
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [boxOpen, setBoxOpen] = useState([]);
    const [clickedApproved, setClickedApproved] = useState([]);

    const getSubmittedClaims = (link) => {
        axios.post(link, {
            id: ids
        }).then((response) => {
            setClaims(response.data);
            setBoxOpen(new Array(claims.length).fill(false));
            setClickedApproved(new Array(claims.length).fill(false));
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
        axios.post("http://localhost:8000/api/sortClaims", {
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
            setTimeout(() => {
                if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                    setIsOpen(false);
                }
            }, 10);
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
        id: "",
        employee_name: "",
        title: "Title",
        description: "I used this money to buy this and that. This is work-related because I had to do this for work. This is my description.",
        amount: "0.00",
        reimbursed: "0.00",
        status: "Manager Approved",
    };

    // Test data end -------------------

    const changeBox = (index) => {
        const temp = [...boxOpen];
        temp[index] = !temp[index];
        setBoxOpen(temp);
    }

    const approveButtonHandler = (index,e) => {
        const temp1 = [...clickedApproved];
        temp1[index] = true;
        setClickedApproved(temp1);
        changeBox(index);
    }

    const rejectButtonHandler = (index) => {
        const temp1 = [...clickedApproved];
        temp1[index] = false;
        setClickedApproved(temp1);
        changeBox(index);
    }

    const managerApproved = (claimId) => {
        axios.post("http://localhost:8000/api/managerApproved", {
            id: claimId
        }).then(() => {
            getSubmittedClaims("http://localhost:8000/api/submittedClaims");
        }).catch((error) => {console.log(error)});
    }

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
                        <li value="0" onClick={getSortedClaims}>Recent</li>
                        <li value="1" onClick={getSortedClaims}>Name</li>
                        <li value="2" onClick={getSortedClaims}>Type</li>
                    </ul>
                )}
            </div>
            <div className="claim-list">
                {claims.map((claim,index) => {
                    return (
                        <div className="claim-box" key={index}>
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
                            {role === "manager" || role === "finance" ? (
                                <div>
                                    <button value={claim.id} onClick={(e) => {approveButtonHandler(index,e)}}>Approve</button>
                                    <button value={claim.id} onClick={(e) => {rejectButtonHandler(index,e)}}>Reject</button>
                                    <div className={boxOpen[index] ? "show" : "hide"}>
                                        <from>
                                            {clickedApproved[index] ? (
                                                <>
                                                    {role === "finance" ? (<>
                                                        <label>Amount to be reimbursed:</label>
                                                        <select>
                                                            <option value="full">Full</option>
                                                            <option value="custom">Custom:</option>
                                                        </select>
                                                        <input type={"number"}/>
                                                    </>) : (
                                                        managerApproved(claim.id)
                                                    )}

                                                </>
                                            ) : (
                                                <>
                                                    <label>Reason for Rejection:</label>
                                                    <textarea></textarea>
                                                </>
                                            )}
                                        </from>
                                    </div>
                                </div>
                            ) : (<p>error</p>)}
                        </div>
                    )
                })}
            </div>
        </>
    );
}

export default SubmittedClaims;