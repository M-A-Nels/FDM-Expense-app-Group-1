import './styles/Colours.css';
import './styles/Login.css';
import axios from "axios";
import {useEffect, useState} from "react";


function Login({setPage,userData,colourMode}) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const login = (e) => {
        e.preventDefault();
        axios.post("http://127.0.0.1:8000/api/login/", {
            username: username,
            password: password,
        }).then((response) => {
            console.log(response.data);
            userData.current = response.data;
            console.log(userData.current.role);
            if (userData.current.role === "admin") {
                console.log("switching");
                setPage(1);
            } else if (userData.current.role === "finance") {
                setPage(2);
            } else if (userData.current.role === "manager" || userData.current.role === "employee") {
                setPage(3);
            } else {
                console.log("wrong username and password");
            }
        }).catch((error) => {console.log(error)});
    }

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            login(e);
        }
    }

    return (
        <div className="login">
            <form onSubmit={login} onKeyDown={handleKeyPress}>
                <input type={"text"} onChange={(e) => setUsername(e.target.value)} value={username} placeholder="Username" />
                <input type={"password"} onChange={(e) => setPassword(e.target.value)} value={password} placeholder="Password" />
                <button type={"submit"}>Log In</button>
            </form>
        </div>
    );
}

export default Login;