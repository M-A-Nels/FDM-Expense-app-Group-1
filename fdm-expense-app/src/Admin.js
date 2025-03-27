import './styles/App.css';
import './styles/Admin.css';
import axios from "axios";
import {useEffect, useState} from "react";


function Admin({userData,setUserData,colourMode,navPage,setNavPage}) {

    const [addFormData, setAddFormData] = useState({
        firstName: "",
        lastName: "",
        dob: "",
        country: "",
        role: "",
        manager: "",
        username: "",
        password: "",
    });
    const [editFormData, setEditFormData] = useState({
        id: "",
        role: "",
    })

    const [users, setUsers] = useState([]);

    const handleAddChange = (e) => {
        setAddFormData({...addFormData, [e.target.name]: e.target.value});
    };

    const handleEditChange = (e) => {
        setEditFormData({...editFormData, [e.target.name]: e.target.value});
    };

    const addUser = (e) => {
        e.preventDefault();
        axios.post("http://localhost:8000/api/addUser", addFormData)
            .then(response => console.log(response.data))
            .catch(error => console.error(error));
    };

    const getUsers = () => {
        axios.get("http://localhost:8000/api/getUsers")
            .then(response => setUsers(response.data))
            .catch(error => console.error(error));
    }

    const editRole = (e) => {
        e.preventDefault();
        axios.post("http://localhost:8000/api/editUser", editFormData)
            .then(response => console.log(response.data))
            .catch(error => console.error(error));
    }

    return (
        <>
            {
                navPage === 0 ? (
                    <form onSubmit={addUser}>
                        <label>First Name</label>
                        <input type="text" name="firstName" value={addFormData.firstName} onChange={handleAddChange} />

                        <label>Last Name</label>
                        <input type="text" name="lastName" value={addFormData.lastName} onChange={handleAddChange} />

                        <label>Date of Birth</label>
                        <input type="date" name="dob" value={addFormData.dob} onChange={handleAddChange} />

                        <label>Country</label>
                        <input type="text" name="country" value={addFormData.country} onChange={handleAddChange} />

                        <label>Role</label>
                        <input type="text" name="role" value={addFormData.role} onChange={handleAddChange} />

                        <label>Manager</label>
                        <input type="text" name="manager" value={addFormData.manager} onChange={handleAddChange} />

                        <label>Username</label>
                        <input type="text" name="username" value={addFormData.username} onChange={handleAddChange} />

                        <label>Password</label>
                        <input type="password" name="password" value={addFormData.password} onChange={handleAddChange} />

                        <button className="submitBtn" type="submit">Submit</button>
                    </form>
                ) : navPage === 1 ? (
                    <form onSubmit={editRole}>
                        <label>Choose User</label>
                        <select name="id" value={editFormData.id} onChange={handleEditChange}>
                            <option value="">Select a user</option>
                            {users.map((user) => (
                                <option key={user.id} value={user.id}>{user.id}: {user.firstName} {user.lastName}</option>
                            ))}
                        </select>

                        <label>Change Role to</label>
                        <select name="role" value={editFormData.role} onChange={handleEditChange}>
                            <option value="">Select a role</option>
                            <option value="finance">Finance Team</option>
                            <option value="manager">Manager</option>
                            <option value="employee">Employee</option>
                        </select>

                        <button className="submitBtn" type="submit">Submit</button>
                    </form>
                ) : (<p>Error</p>)
            }
        </>
    );
}

export default Admin;