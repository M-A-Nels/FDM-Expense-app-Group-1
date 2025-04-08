import './styles/Admin.css';
import './styles/Forms.css';
import './styles/Buttons.css';
import axios from "axios";
import {useEffect, useState} from "react";


function Admin({userData,colourMode,navPage,setNavPage,page}) {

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

    useEffect(() => {
        if (page === 1) {
            getUsers();
            getManagers();
        }
    }, [navPage,page]);

    const [users, setUsers] = useState([]);
    const [managers, setManagers] = useState([]);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleAddChange = (e) => {
        setError("");
        console.log('Name:', e.target.name, 'Value:', e.target.value);
        // Validate date of birth when changes - must be in the past at least 18 years
        if (e.target.name === "dob") {
            var dob = new Date(e.target.value);
            var today = new Date();

            if (dob > today) {
                setError("Date of birth cannot be in the future.");
                return;
            }
            //  Calculate age
            var age = today.getFullYear() - dob.getFullYear();
            var monthDiff = today.getMonth() - dob.getMonth();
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
        console.log("manafgers:"+managers);
    }

    const editRole = (e) => {
        e.preventDefault();
        axios.post("http://127.0.0.1:8000/api/editUser/", editFormData)
            .then(response => console.log(response.data))
            .catch(error => console.error(error));
    }

    const deleteUser = (e) => {
        e.preventDefault();
        if (window.confirm("Are you sure you want to delete this user?")) {
            axios.post("http://127.0.0.1:8000/api/deleteUser/", {
                id: deleteFormData.id,
            })
                .then(response => console.log(response.data))
                .catch(error => console.error(error));
        }
    }

    return (
        <div className="form-box">
            {
                navPage === 0 ? (
                    <form onSubmit={addUser}>
                        <label>First Name</label>
                        <input type="text" name="firstName" placeholder="First Name" value={addFormData.firstName} onChange={handleAddChange} required={true}/>

                        <label>Last Name</label>
                        <input type="text" name="lastName" placeholder="Last Name" value={addFormData.lastName} onChange={handleAddChange} required={true}/>

                        <label>Date of Birth</label>
                        <input type="date" name="dob" value={addFormData.dob} onChange={handleAddChange} required={true}/>

                        <label>Country</label>
                        <select name="country" value={addFormData.country} onChange={handleAddChange} required={true}>
                            <option value="United-Kingdom">United Kingdom</option>
                            <option value="Germany">Germany</option>
                            <option value="United-States">United States</option>
                            <option value="Canada">Canada</option>
                            <option value="Switzerland">Switzerland</option>
                            <option value="Poland">Poland</option>
                            <option value="South-Africa">South Africa</option>
                            <option value="Hong-Kong">Hong Kong</option>
                            <option value="Singapore">Singapore</option>
                            <option value="China">China</option>
                            <option value="Australia">Australia</option>
                            <option value="New-Zealand">New Zealand</option>
                        </select>


                        <label>Role:</label>
                        <select name="role" value={addFormData.role} onChange={handleAddChange} required={true}>
                            <option value="employee">Employee</option>
                            <option value="manager">Manager</option>
                            <option value="finance">Finance</option>
                        </select>

                        {/* Show extra manager or employee if finance */}
                        {addFormData.role === "finance" ? (
                            <>
                                <label>Employee or Manager:</label>
                                <select name="add_role" value={addFormData.add_role} onChange={handleAddChange} required={true}>
                                    <option value="employee">Employee</option>
                                    <option value="manager">Manager</option>
                                </select>
                            </>
                        ) : ( null
                        )}

                        <label>Manager:</label>
                        <select name="manager" value={addFormData.manager} onChange={handleAddChange}>
                            <option value="">None</option>
                            {managers.map((manager) => (
                                <option key={manager.id} value={manager.id}>ID:{manager.id} - {manager.firstName} {manager.lastName}</option>
                            ))}
                        </select>

                        <label>Username</label>
                        <input type="text" name="username" placeholder="Username" value={addFormData.username} onChange={handleAddChange} required={true}/>

                        <label>Password</label>
                        <input type="password" name="password" placeholder="Password" value={addFormData.password} onChange={handleAddChange} required={true}/>

                        <button className="bigGreen" type="submit">Submit</button>

                        {console.log("success: " + success)}
                        {error && <p className="error">{error}</p>}
                        {success && <p className="success">{success}</p>}
                    </form>
                ) : navPage === 1 ? (
                    <form onSubmit={editRole}>
                        <label>Choose User:</label>
                        <select name="id" value={editFormData.id} onChange={handleEditChange} required={true}>
                            <option value="">Select a user</option>
                            {users.map((user) => (
                                <option key={user.id} value={user.id}>ID:{user.id} - {user.firstName} {user.lastName}</option>
                            ))}
                        </select>

                        <label>Change Role to:</label>
                        <select name="role" value={editFormData.role} onChange={handleEditChange} required={true}>
                            <option value="employee">Employee</option>
                            <option value="manager">Manager</option>
                            <option value="finance">Finance Team</option>
                        </select>

                        <label>Manager</label>
                        <select name="manager" value={editFormData.manager} onChange={handleEditChange}>
                            <option value="">Select a Manager</option>
                            {managers.map((manager) => (
                                <option key={manager.id} value={manager.id}>ID:{manager.id} - {manager.firstName} {manager.lastName}</option>
                            ))}
                        </select>

                        <label>Username</label>
                        <input type="text" name="username" placeholder="Username" value={editFormData.username} onChange={handleEditChange}/>

                        <label>Password</label>
                        <input type="password" name="password" placeholder="Password" value={editFormData.password} onChange={handleEditChange}/>

                        <button className="bigGreen" type="submit">Submit</button>
                    </form>
                ) : navPage === 2 ? (
                    <form id="userSelect" onSubmit={deleteUser}>
                        <label>Select user to delete:</label>
                        <select name="id" value={deleteFormData.id} onChange={handleDeleteChange} required={true}>
                            <option value="">Select a user</option>
                            {users.map((user) => (
                                <option key={user.id} value={user.id}>{user.id}: {user.firstName} {user.lastName}</option>
                            ))}
                        </select>
                        <button className="bigGreen" type="submit">Delete</button>
                    </form>
                ) : (<p>Error</p>)
            }
        </div>
    );
}

export default Admin;