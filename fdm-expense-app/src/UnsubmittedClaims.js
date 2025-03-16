import './App.css';
import axios from "axios";
import {useEffect, useState} from "react";


function UnsubmittedClaims({userData,colourMode}) {
    const [unsubmittedClaims, setUnsubmittedClaims] = useState([]);

    const getSubmittedClaims = () => {
        axios.post("http://localhost:8000/api/unsubmittedClaims", {
            id: userData.id
        }).then((response) => {
            setUnsubmittedClaims(response.data);
        }).catch((error) => {console.log(error)});
    }

    useEffect(() => {
        getSubmittedClaims();
    })

    const getSortedClaims = (e) => {
        axios.post("http://localhost:8000/api/sortClaims", {
            id: userData.id,
            sort: e.target.value,
        }).then((response) => {
            setUnsubmittedClaims(response.data);
        }).catch((error) => {console.log(error)});
    }

    return (
        <>
            <div className="splitUnsubmitted">
                <h2>Unsubmitted Claims:</h2>
                <div>
                    <p>Sort by:</p>
                    <select onChange={getSortedClaims}>
                        <option value="Recent">Recent</option>
                        <option value="Name">Name</option>
                        <option value="Type">Type</option>
                    </select>
                </div>
                <button>Submit All</button>
            </div>

            {unsubmittedClaims.map((claim,index) => {
                return (
                    <div className="splitUnsubmitted">
                        <div>
                            <h3>{claim.title}</h3>
                            <p>{claim.description}</p>
                        </div>
                        <div>
                            <p>{claim.amount}</p>
                        </div>
                        <div>
                            <button>Submit</button>
                            <button>Edit</button>
                            <button>Delete</button>
                        </div>
                    </div>
                )
            })}
        </>
    );
}

export default UnsubmittedClaims;