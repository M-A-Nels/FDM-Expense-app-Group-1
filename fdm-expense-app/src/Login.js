import './styles/Colours.css';
import './styles/Login.css';
import './styles/Buttons.css';
import axios from "axios";
import {useEffect, useState} from "react";


function Login({setPage,userData,colourMode,pageLanguage}) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [invalidFields, setInvalidFields] = useState({ username: false, password: false });

    const login = (e) => {
        e.preventDefault();

        // Check if empty

        const hasError = username.trim() === "" || password.trim() === "";

        setInvalidFields({
            username: username.trim() === "",
            password: password.trim() === ""
        });

        if (hasError) {
            setError("Please fill out all fields.");
            return;
        }

        // Try to login

        setError("");
        axios.post("http://127.0.0.1:8000/api/login/", {
            username: username,
            password: password,
        }).then((response) => {
            userData.current = response.data;
            console.log(userData.current);
            if (userData.current.role === "admin") {
                console.log("switching");
                setPage(1);
            } else if (userData.current.role === "finance") {
                setPage(2);
            } else if (userData.current.role === "manager" || userData.current.role === "employee") {
                setPage(3);
            } else {
                setError("Wrong username or password");
                setInvalidFields({ username: false, password: true });
            }
        }).catch((error) => {
            console.log(error)
            setInvalidFields({ username: false, password: true });
            setError("Wrong username or password");
        });
    }

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            login(e);
        }
    }

    return (
        <div className="login">
            <form onSubmit={login} onKeyDown={handleKeyPress}>
                <input
                    type={"text"} 
                    onChange={(e) => setUsername(e.target.value)} 
                    value={username} 
                    placeholder={!pageLanguage? "" : pageLanguage["Username"]}
                    className={invalidFields.username ? "login-error" : ""}/>
                <input 
                    type={"password"} 
                    onChange={(e) => setPassword(e.target.value)} 
                    value={password} 
                    placeholder={!pageLanguage? "" : pageLanguage["Password"]}
                    className={invalidFields.password ? "login-error" : ""}/>
                <button className="bigGreen" type={"submit"}>{!pageLanguage? "" : pageLanguage["Log In"]}</button>
                {error && <p className="login-error">{error}</p>}
            </form>
        </div>
    );
}

export default Login;