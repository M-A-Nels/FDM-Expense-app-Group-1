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
    const [OtpLogin, setOtpLogin] = useState(false);
    const [otp, setOtp] = useState("");
    const [qrCode, setQrCode] = useState(false);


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
            if (userData.current.role === "admin") { // no otp for admin
                console.log("switching");
                setPage(1);
            } else if (userData.current.role !== "invalid") {
                setOtpLogin(true);
            } else
            {
                setError("Wrong username or password");
                setInvalidFields({ username: false, password: true });
            }
            // } else if (userData.current.role === "finance") {
            //     setPage(2);
            // } else if (userData.current.role === "manager" || userData.current.role === "employee") {
            //     setPage(3);
            // } else {
            //     setError("Wrong username or password");
            //     setInvalidFields({ username: false, password: true });
            // }
        }).catch((error) => {
            console.log(error)
            setInvalidFields({ username: false, password: true });
            setError("Wrong username or password");
        });
    }

    const OtpCheck = (e) => {
        e.preventDefault();

        // Check if empty
        const hasError = otp.trim() === "";

        if (hasError) {
            setError("Please fill out all fields.");
            return;
        }

        setError("");

        //Verify OTP
        axios.post("http://127.0.0.1:8000/api/check_totp/", {
            key: userData.current.key,
            otp: otp,
        }).then((response) => {
            console.log(response.data);
            if (response.data.status === "success") {
                if (userData.current.role === "finance") {
                    setPage(2);
                } else if (userData.current.role === "manager" || userData.current.role === "employee") {
                    setPage(3);
                }
            } else {
                setError("Wrong OTP");
            }
        })
        .catch((error) => {
            console.log(error)
            setError("Wrong OTP");
        });

    }

    const genQR = async (event) => {
        event.preventDefault();
        console.log("Generating QR code...")
        console.log(userData.current);
        // setQrCode(true);
        // Generate QR code
        try {
            await axios.post("http://127.0.0.1:8000/api/generate_qrcode/", {
                id: userData.current.id,
                key: userData.current.key,
                f_name: userData.current.f_name,
                l_name: userData.current.l_name,
            }).then((response) => {
                console.log(response.data);
            })}
        catch (error) {
            console.error("Error generating QR code:", error);
        }
       
    }



    const handleKeyPress = (e) => {
        if (e.key === "Enter" && !OtpLogin) {
            login(e);
        } else if (e.key === "Enter" && OtpLogin) {
            OtpCheck(e);
        }
    }

    return (
        <div className="login">
            {OtpLogin ? (
                <div>
                    <h2>OTP Login</h2>
                    <div>
                        {qrCode && <div className='QrCode'>
                            <img src='qrcodes/qrcode.png' alt="QR Code" />
                        </div>}
                        <button className="bigGreen" onClick={(event) => genQR(event)}>Generate QR Code</button>
                    </div>
                    <form onSubmit={OtpCheck}>
                        <p>Please enter the OTP on authenticator app.</p>
                        <input 
                            type={"number"} 
                            placeholder="Enter OTP" 
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                        />
                        <button className="bigGreen" type={"submit"}>Verify</button>
                        {error && <p className="login-error">{error}</p>}
                    </form>
                 </div>
            ) : (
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
            </form>)}
        </div>
    );
}

export default Login;