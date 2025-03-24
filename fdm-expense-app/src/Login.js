import './styles/App.css';
import axios from "axios";
import {useEffect, useState} from "react";


function Login({setPage,userData,setUserData,colourMode}) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const login = (e) => {
        e.preventDefault();
        axios.post("http://localhost:8000/api/login", {
            username: username,
            password: password,
        }).then((response) => {
            setUserData(response.data);
            if (userData.role === "admin") {
                setPage(1);
            } else if (userData.role === "finance") {
                setPage(2);
            } else if (userData.role === "manager" || userData.role === "employee") {
                setPage(3);
            } else {
                setPage(4);
            }
        }).catch((error) => {console.log(error)});
    }

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            login();
        }
    }

    return (
        <>
            <form onSubmit={login} onKeyDown={handleKeyPress}>
                <input type={"text"} onChange={(e) => setUsername(e.target.value)} value={username} placeholder="Username" />
                <input type={"password"} onChange={(e) => setPassword(e.target.value)} value={password} placeholder="Password" />
                <button type={"submit"}>Login</button>
            </form>
        </>
    );
}

export default Login;