import './styles/App.css';
import './styles/Claims.css';
import axios from "axios";
import {useEffect, useRef, useState} from "react";


function SubmittedClaims({ids,colourMode, role, approvable, navPage}) {

    const [claims, setClaims] = useState([]);
    const [sortOption, setSortOption] = useState("Recent");
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [showEvidence, setShowEvidence] = useState(null);
    const [img, setImg] = useState(null);
    const [selectedAction, setSelectedAction] = useState(null); // index approve/reject

    useEffect(() => {
        setClaims([]);
        setSortOption("Recent");
        setDropdownOpen(false);
        setShowEvidence(null);
        setImg(null);
        setSelectedAction(null);
    }, [navPage]);

    const getSubmittedClaims = (link) => {
        axios.post("http://localhost:8000/api/submittedClaims/", {
            id: ids
        }).then((response) => {
            setClaims(response.data);
        }).catch((error) => {console.log(error)});

        setShowEvidence(null);
    }

    useEffect(() => {
        getSubmittedClaims();
    },[])

    const getSortedClaims = (e) => {
        let link = ""
        if (role === 'finance') {
            link = "http://localhost:8000/api/sortClaimsFinance/";
        }
        else {
            link = "http://localhost:8000/api/sortSubmittedClaims/";
        }
        axios.post(link, {
            id: ids,
            sort: e.target.value,
        }).then((response) => {
            setClaims(response.data);
            setSortOption(e.target.innerText);
            setDropdownOpen(false);
        }).catch((error) => {console.log(error)});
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

    const getImage = async (claimId) => {
        try {
            const response = await axios.get("http://localhost:8000/api/getImage/", {
                responseType: "blob",
                params: { id: claimId }
            });
            return URL.createObjectURL(response.data);
        } catch (error) {
            console.error("Error fetching image:", error);
            return null;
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
                        <li onClick={(e) => getSortedClaims(e, "recent")}>Recent</li>
                        <li onClick={(e) => getSortedClaims(e, "name")}>Name</li>
                        <li onClick={(e) => getSortedClaims(e, "type")}>Type</li>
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