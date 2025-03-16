import './App.css';
import axios from "axios";
import {useEffect, useState} from "react";


function SubmittedClaims({ids,colourMode}) {

    const [claims, setClaims] = useState([]);

    const getSubmittedClaims = () => {
        axios.post("http://localhost:8000/api/submittedClaims", {
            id: ids
        }).then((response) => {
            setClaims(response.data);
        }).catch((error) => {console.log(error)});
    }

    useEffect(() => {
        getSubmittedClaims();
    })

    const getSortedClaims = (e) => {
        axios.post("http://localhost:8000/api/sortClaims", {
            id: ids,
            sort: e.target.value,
        }).then((response) => {
            setClaims(response.data);
        }).catch((error) => {console.log(error)});
    }

    // Test data  ------------------------

    claims[0] = {
        id: "",
        employee_name: "",
        title: "Title",
        company: "Uber",
        description: "desc",
        amount: "0.00",
        reimbursed: "0.00",
        status: "pending",
        date: "12/10/2025",
    };

    // Test data end -------------------

    return (
        <>
            <div className="split">
                <h2>Submitted Claims:</h2>
                <div>
                    <p>Sort by:</p>
                    <select onChange={getSortedClaims}>
                        <option value="0">Recent</option>
                        <option value="1">Name</option>
                        <option value="2">Type</option>
                    </select>
                </div>
            </div>

            {claims.map((claim) => {
                return (
                    <div className="split">
                        <div>
                            <h3>{claim.title}</h3>
                            <p>{claim.employee_name}</p>
                            <p>{claim.company}</p>
                            <p>{claim.description}</p>
                        </div>
                        <div>
                            <p>{claim.amount}</p>
                            <p>{claim.reimbursed}</p>
                            <p>{claim.status}</p>
                            <p>{claim.date}</p>
                        </div>
                    </div>
                )
            })}
        </>
    );
}

export default SubmittedClaims;