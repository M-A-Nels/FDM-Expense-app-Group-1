import './styles/Admin.css';
import './styles/Forms.css';
import './styles/Buttons.css';
import axios from "axios";
import {useEffect, useState} from "react";
import Modal from "react-modal";


function Admin({userData,colourMode,navPage,setNavPage,page,pageLanguage}) {

    const [addFormData, setAddFormData] = useState({
        firstName: "",
        lastName: "",
        dob: "",
        country: "United-Kingdom",
        role: "employee",
        add_role: "employee",
        manager: "",
        username: "",
        password: "",
    });
    const [editFormData, setEditFormData] = useState({
        id: "",
        role: "",
        manager: "",
        username: "",
        password: "",
    })
    const [deleteFormData, setDeleteFormData] = useState({
        id: "",
    })
    const [editPopupOpen, setEditPopupOpen] = useState(false);
    const [editResult, setEditResult] = useState({status: ""})
    const [deleteResult, setDeleteResult] = useState({status: ""})

    useEffect(() => {
        setTimeout(() => {
            setEditResult({status: ""});
        }, 5000)
    }, [editResult]);

    useEffect(() => {
        if (page === 1) {
            getUsers();
            getManagers();
        }
    }, [navPage, page]);

    const [users, setUsers] = useState([]);
    const [managers, setManagers] = useState([]);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => {
                setSuccess("");
            }, 5000);
            return () => clearTimeout(timer); // clean up
        }
    }, [success]);
    
    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                setError("");
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    const handleAddChange = (e) => {
        setError("");
        console.log('Name:', e.target.name, 'Value:', e.target.value);
        // Validate date of birth when changes - must be in the past at least 18 years
        if (e.target.name === "dob") {
            let dob = new Date(e.target.value);
            let today = new Date();

            if (dob > today) {
                setError("Date of birth cannot be in the future.");
                return;
            }
            //  Calculate age
            let age = today.getFullYear() - dob.getFullYear();
            let monthDiff = today.getMonth() - dob.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
                age--;
            }
            if (age < 18) {
                setError("You must be at least 18 years old.");
                return;
            }

        }

        setAddFormData({...addFormData, [e.target.name]: e.target.value});
    };

    const handleEditChange = (e) => {
        setEditFormData({...editFormData, [e.target.name]: e.target.value});
    };

    const handleDeleteChange = (e) => {
        setDeleteFormData({...deleteFormData, [e.target.name]: e.target.value});
    };

    const addUser = (e) => {
        e.preventDefault();
        axios.post("http://127.0.0.1:8000/api/addUser/", addFormData)
            .then(response => setSuccess(response.data))
            .catch(error => setError("Error: " + error.response.data.error));
        setAddFormData({
            firstName: "",
            lastName: "",
            dob: "",
            country: "United-Kingdom",
            role: "employee",
            add_role: "employee",
            manager: "",
            username: "",
            password: "",
        })
        getManagers();
    };

    const getUsers = () => {
        axios.get("http://127.0.0.1:8000/api/getUsers/")
            .then(response => setUsers(response.data))
            .catch(error => console.error(error));
    }

    const getManagers = () => {
        axios.get("http://127.0.0.1:8000/api/getManagers/")
            .then(response => setManagers(response.data))
            .catch(error => console.error(error));
        console.log("manafgers:" + managers);
    }

    const editRole = (e) => {
        e.preventDefault();
        const user = users.find(u => u.id === parseInt(editFormData.id));
        const manager = managers.find(m => m.id === parseInt(editFormData.manager));


        if (!manager) {
            axios.post("http://127.0.0.1:8000/api/editUser/", editFormData)
                .then(response => setSuccess(response.data.status))
                .catch(error => setError("Error: " + error.response.data.error));
                return;
        } else if (user.firstName === manager.firstName && user.lastName === manager.lastName) {
            setEditPopupOpen(true);
        } else {
            axios.post("http://127.0.0.1:8000/api/editUser/", editFormData)
                .then(response => setEditResult(response.data))
                .catch(error => console.error(error));
        }
        setEditFormData({
            id: "",
            role: "",
            manager: "",
            username: "",
            password: "",
        })
    }

    const deleteUser = (e) => {
        e.preventDefault();
        if (window.confirm("Are you sure you want to delete this user?")) {
            axios.post("http://127.0.0.1:8000/api/deleteUser/", {
                id: deleteFormData.id,
            })
                .then(response => setDeleteResult(response.data))
                .catch(error => console.error(error));
        }
        setDeleteFormData({
            id: "",
        })
    }

    const errorWithEdit = {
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
            justifyItems: 'left',
        },
    };

    return (
        <div className="form-box">
            {
                navPage === 0 ? (
                    <form onSubmit={addUser}>
                        <label>{!pageLanguage ? "" : pageLanguage["First Name"]}</label>
                        <input type="text" name="firstName"
                               placeholder={!pageLanguage ? "" : pageLanguage["First Name"]}
                               value={addFormData.firstName} onChange={handleAddChange} required={true}/>

                        <label>{!pageLanguage ? "" : pageLanguage["Last Name"]}</label>
                        <input type="text" name="lastName" placeholder={!pageLanguage ? "" : pageLanguage["Last Name"]}
                               value={addFormData.lastName} onChange={handleAddChange} required={true}/>

                        <label>{!pageLanguage ? "" : pageLanguage["Date of Birth"]}</label>
                        <input type="date" name="dob" value={addFormData.dob} onChange={handleAddChange}
                               required={true}/>

                        <label>{!pageLanguage ? "" : pageLanguage["Country"]}</label>
                        <select name="country" value={addFormData.country} onChange={handleAddChange} required={true}>
                            <option value="UnitedKingdom">{!pageLanguage ? "" : pageLanguage["United Kingdom"]}</option>
                            <option value="Germany">{!pageLanguage ? "" : pageLanguage["Germany"]}</option>
                            <option value="UnitedStates">{!pageLanguage ? "" : pageLanguage["United States"]}</option>
                            <option value="Canada">{!pageLanguage ? "" : pageLanguage["Canada"]}</option>
                            <option value="Switzerland">{!pageLanguage ? "" : pageLanguage["Switzerland"]}</option>
                            <option value="Poland">{!pageLanguage ? "" : pageLanguage["Poland"]}</option>
                            <option value="SouthAfrica">{!pageLanguage ? "" : pageLanguage["South Africa"]}</option>
                            <option value="HongKong">{!pageLanguage ? "" : pageLanguage["Hong Kong"]}</option>
                            <option value="Singapore">{!pageLanguage ? "" : pageLanguage["Singapore"]}</option>
                            <option value="China">{!pageLanguage ? "" : pageLanguage["China"]}</option>
                            <option value="Australia">{!pageLanguage ? "" : pageLanguage["Australia"]}</option>
                            <option value="NewZealand">{!pageLanguage ? "" : pageLanguage["New Zealand"]}</option>
                        </select>

                        <label>{!pageLanguage ? "" : pageLanguage["Role"]}:</label>
                        <select name="role" value={addFormData.role} onChange={handleAddChange} required={true}>
                            <option value="employee">{!pageLanguage ? "" : pageLanguage["Employee"]}</option>
                            <option value="manager">{!pageLanguage ? "" : pageLanguage["Manager"]}</option>
                            <option value="finance">{!pageLanguage ? "" : pageLanguage["Finance"]}</option>
                        </select>

                        {addFormData.role === "finance" ? (
                            <>
                                <label>{!pageLanguage ? "" : pageLanguage["Employee or Manager"]}:</label>
                                <select name="add_role" value={addFormData.add_role} onChange={handleAddChange}
                                        required={true}>
                                    <option value="employee">{!pageLanguage ? "" : pageLanguage["Employee"]}</option>
                                    <option value="manager">{!pageLanguage ? "" : pageLanguage["Manager"]}</option>
                                </select>
                            </>
                        ) : null}

                        <label>{!pageLanguage ? "" : pageLanguage["Manager"]}:</label>
                        <select name="manager" value={addFormData.manager} onChange={handleAddChange}>
                            <option value="">{!pageLanguage ? "" : pageLanguage["None"]}</option>
                            {managers.map((manager) => (
                                <option key={manager.id}
                                        value={manager.id}>ID:{manager.id} - {manager.firstName} {manager.lastName}</option>
                            ))}
                        </select>

                        <label>{!pageLanguage ? "" : pageLanguage["Username"]}</label>
                        <input type="text" name="username" placeholder={!pageLanguage ? "" : pageLanguage["Username"]}
                               value={addFormData.username} onChange={handleAddChange} required={true}/>

                        <label>{!pageLanguage ? "" : pageLanguage["Password"]}</label>
                        <input type="password" name="password"
                               placeholder={!pageLanguage ? "" : pageLanguage["Password"]} value={addFormData.password}
                               onChange={handleAddChange} required={true}/>

                        <button className="bigGreen"
                                type="submit">{!pageLanguage ? "" : pageLanguage["Submit"]}</button>

                        {console.log("success: " + success)}
                        {error && <p className="error">{error}</p>}
                        {success && <p className="success">{success}</p>}
                    </form>
                ) : navPage === 1 ? (
                    <form onSubmit={editRole}>
                        <label>{!pageLanguage ? "" : pageLanguage["Choose User"]}:</label>
                        <select name="id" value={editFormData.id} onChange={handleEditChange} required={true}>
                            <option value="">{!pageLanguage ? "" : pageLanguage["Select a user"]}</option>
                            {users.map((user) => (
                                <option key={user.id}
                                        value={user.id}>ID:{user.id} - {user.firstName} {user.lastName}</option>
                            ))}
                        </select>

                        <label>{!pageLanguage ? "" : pageLanguage["Change Role to"]}:</label>
                        <select name="role" value={editFormData.role} onChange={handleEditChange} required={true}>
                            <option value="employee">{!pageLanguage ? "" : pageLanguage["Employee"]}</option>
                            <option value="manager">{!pageLanguage ? "" : pageLanguage["Manager"]}</option>
                            <option value="finance">{!pageLanguage ? "" : pageLanguage["Finance Team"]}</option>
                        </select>

                        <label>{!pageLanguage ? "" : pageLanguage["Manager"]}</label>
                        <select name="manager" value={editFormData.manager} onChange={handleEditChange}>
                            <option value="">{!pageLanguage ? "" : pageLanguage["Select a Manager"]}</option>
                            {managers.map((manager) => (
                                <option key={manager.id}
                                        value={manager.id}>ID:{manager.id} - {manager.firstName} {manager.lastName}</option>
                            ))}
                        </select>

                        <label>{!pageLanguage ? "" : pageLanguage["Username"]}</label>
                        <input type="text" name="username" placeholder={!pageLanguage ? "" : pageLanguage["Username"]}
                               value={editFormData.username} onChange={handleEditChange}/>

                        <label>{!pageLanguage ? "" : pageLanguage["Password"]}</label>
                        <input type="password" name="password"
                               placeholder={!pageLanguage ? "" : pageLanguage["Password"]} value={editFormData.password}
                               onChange={handleEditChange}/>
                        <Modal isOpen={editPopupOpen} onRequestClose={() => setEditPopupOpen(false)}
                               contentLabel="Edit error pop up" style={errorWithEdit}>
                            <button className={'x'} onClick={() => setEditPopupOpen(false)}>x</button>
                            <p className={'error-text'}>{!pageLanguage ? "" : pageLanguage["The user and the manager can not be the same!"]}</p>
                        </Modal>
                        <button className="bigGreen"
                                type="submit">{!pageLanguage ? "" : pageLanguage["Submit"]}</button>
                        {editResult.status === "failure" &&
                            <p className="error">{!pageLanguage ? "" : pageLanguage["Error editing User!"]}</p>}
                        {editResult.status === "success" &&
                            <p className="success">{!pageLanguage ? "" : pageLanguage["User has been edited successfully!"]}</p>}
                    </form>
                ) : navPage === 2 ? (
                    <form id="userSelect" onSubmit={deleteUser}>
                        <label>{!pageLanguage ? "" : pageLanguage["Select user to delete"]}:</label>
                        <select name="id" value={deleteFormData.id} onChange={handleDeleteChange} required={true}>
                            <option value="">{!pageLanguage ? "" : pageLanguage["Select a user"]}</option>
                            {users.map((user) => (
                                <option key={user.id}
                                        value={user.id}>{user.id}: {user.firstName} {user.lastName}</option>
                            ))}
                        </select>
                        <button className="bigGreen"
                                type="submit">{!pageLanguage ? "" : pageLanguage["Delete"]}</button>
                        {editResult.status === "failure" &&
                            <p className="error">{!pageLanguage ? "" : pageLanguage["Error Deleting User!"]}</p>}
                        {editResult.status === "success" &&
                            <p className="success">{!pageLanguage ? "" : pageLanguage["User has been deleted successfully!"]}</p>}
                    </form>
                ) : (<p>{!pageLanguage ? "" : pageLanguage["Error"]}</p>)
            }
        </div>
    );
}

export default Admin;