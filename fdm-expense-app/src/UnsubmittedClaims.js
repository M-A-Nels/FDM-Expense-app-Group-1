import './styles/App.css';
import './styles/Claims.css';
import axios from "axios";
import {useEffect, useState} from "react";


function UnsubmittedClaims({userData,colourMode,setNavPage,setClaimIdForEdit}) {
    const [unsubmittedClaims, setUnsubmittedClaims] = useState([]);
    const [expand, setExpand] = useState([]);
    const [img, setImg] = useState(null);

    const getUnsubmittedClaims = () => {
        axios.post("http://localhost:8000/api/unsubmittedClaims", {
            id: userData.id
        }).then((response) => {
            setUnsubmittedClaims(response.data);
            setExpand(new Array(unsubmittedClaims.length).fill(false));
        }).catch((error) => {console.log(error)});
    }

    useEffect(() => {
        getUnsubmittedClaims();
    }, []);

    const getSortedClaims = (e) => {
        axios.post("http://localhost:8000/api/sortClaims", {
            id: userData.id,
            sort: e.target.value,
        }).then((response) => {
            setUnsubmittedClaims(response.data);
        }).catch((error) => {console.log(error)});
    }

    const submitClaim = (e) => {
        axios.post("http://localhost:8000/api/submitClaim", {
            id: e.target.value,
        }).then(() => {
            getUnsubmittedClaims();
        }).catch((error) => {console.log(error)});
    }

    const deleteClaim = (e) => {
        axios.post("http://localhost:8000/api/deleteClaim", {
            id: e.target.value,
        }).then(() => {
            getUnsubmittedClaims();
        }).catch((error) => {console.log(error)});
    }

    const submitAllClaims = () => {
        for (let i = 0; i < unsubmittedClaims.length; i++) {
            axios.post("http://localhost:8000/api/submitClaim", {
                id: unsubmittedClaims[i].id,
            }).catch((error) => {console.log(error)});
        }
        getUnsubmittedClaims();
    }

    const editClaim = (e) => {
        setClaimIdForEdit(e.target.value);
        setUnsubmittedClaims([{}]);
        setNavPage(2);
    }

    const expandBox = async (index, claimId) => {
        try {
            const imageUrl = await getImage(claimId);
            setImg(imageUrl);
        } catch (error) {
            console.error("Error fetching image:", error);
        }

        const temp = new Array(expand.length).fill(false);
        temp[index] = !temp[index];
        setExpand(temp);
    };

    const getImage = async (claimId) => {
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
                <button onClick={submitAllClaims}>Submit All</button>
            </div>

            {unsubmittedClaims.map((claim,index) => {
                return (
                    <button onClick={() => expandBox(index)}>
                        <div className="splitUnsubmitted">
                            <div>
                                <h3>{claim.title}</h3>
                                <p>{claim.company}</p>
                                <p>{claim.description}</p>
                            </div>
                            <div>
                                <p>{claim.amount}</p>
                                <p>{claim.date}</p>
                            </div>
                            <div>
                                <button value={claim.id} onClick={submitClaim}>Submit</button>
                                <button value={claim.id} onClick={editClaim}>Edit</button>
                                <button value={claim.id} onClick={deleteClaim}>Delete</button>
                            </div>
                        </div>
                        {expand[index] ? (
                            <div>
                                <p>Evidence:</p>
                                <img src={img} alt={`Evidence ${claim.id}`} />
                            </div>
                        ) : (<></>)}
                    </button>
                )
            })}
        </>
    );
}

export default UnsubmittedClaims;