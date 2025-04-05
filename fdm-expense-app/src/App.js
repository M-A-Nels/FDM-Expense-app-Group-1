import logo from './images/logo1.png';
import mode from './images/mode.png';
import menu from './images/menu.png';
import './styles/App.css';
import { useState, useEffect, useRef } from "react";
import Login from "./Login";
import Admin from "./Admin";
import Finance from "./Finance";
import EmployeeAndManager from "./EmployeeAndManager";

function App() {

    const [page, setPage] = useState(0);
    const [navPage, setNavPage] = useState(0);
    const [colourMode, setColourMode] = useState("lightMode");
    const userData= useRef({});
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [navbarOpen, setNavbarOpen] = useState(false);

    const dropdownRef = useRef(null);

    // Test -----------------
<<<<<<< HEAD
    // 0 0 Login
    // 1 2 Admin
    // 2 3 Finance
    // 3 4 Employee and Manager

    useEffect(() => {
        setPage(0);
        setNavPage(0);
        userData.current.role = "";
=======
/*
    useEffect(() => {
        setPage(3);
        setNavPage(0);
        userData.current.role = "employee";
>>>>>>> 6d0b51ca5de2eea5cf3f413382346c1dc1410804
    }, [])
*/

    // Test end ------------------

    const changeColorMode = () => {
        if (colourMode === "lightMode") {
            setColourMode("darkMode");
        } else {
            setColourMode("lightMode");
        }
    }

    useEffect(() => {
        // Only set initial role if the user is logged in
        if (userData.current.role) {
            setIsLoggedIn(true);
        }
    }, [userData.current.role])

    const Logout = () => {
        window.confirm("Are you sure you want to logout?")
        setPage(0);
        setNavPage(0);
        userData.current = {};
        setIsLoggedIn(false);
    }

    // Handle Dropdown Click
    const toggleDropdown = (event) => {
        event.stopPropagation();
        setDropdownOpen(!dropdownOpen);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("click", handleClickOutside);
        return () => {
            document.removeEventListener("click", handleClickOutside);
        };
    }, []);

    return (
        <div className={`${colourMode} ${navbarOpen ? 'open' : ''}`}>
            <header className={`main-header ${navbarOpen ? 'open' : ''}`}>
                <img src={logo} className="logo" alt="logo" />
<<<<<<< HEAD
                {/* don't show menuBtn if role = "" */}
                {userData.current.role && (
                    <button className="menuBtn" onClick={() => setNavbarOpen(!navbarOpen)}>
                        <img src={menu} alt="menu" />
                    </button>
                )}
                <nav className={`nav-box ${navbarOpen ? 'open' : ''}`}>
                    {isLoggedIn && (
                        <ul>
                            {userData.current.role === "manager" || userData.current.role === "employee" ? (
                                <>
                                    <li><button onClick={() => setNavPage(0)}>Submitted Claims</button></li>
                                    <li><button onClick={() => setNavPage(1)}>Unsubmitted Claims</button></li>
                                    {userData.role === "manager" && (
                                        <li><button onClick={() => setNavPage(3)}>Manager Tab</button></li>
                                    )}
                                </>
                            ) : userData.current.role === "admin" ? (
                                <>
                                    <li><button onClick={() => setNavPage(0)}>Add New User</button></li>
                                    <li><button onClick={() => setNavPage(1)}>Edit User Account</button></li>
                                    <li><button onClick={() => setNavPage(2)}>Delete User</button></li>
                                </>
                            ) : userData.current.role === "finance" ? (
                                <>
                                    <li><button onClick={() => setNavPage(0)}>Submitted Claims</button></li>
                                    <li><button onClick={() => setNavPage(1)}>Download Claims</button></li>
                                </>
                            ) : null}
                            <li><button onClick={Logout}>Logout</button></li>
                        </ul>
                    )}
=======
                <nav className="nav-box">
                    <ul>
                        {userData.current.role === "manager" || userData.current.role === "employee" ? (
                            <>
                                <li><button onClick={() => setNavPage(0)}>Make New Claims</button></li>
                                <li><button onClick={() => setNavPage(1)}>Unsubmitted Claims</button></li>
                                <li><button onClick={() => setNavPage(2)}>Submitted Claims</button></li>
                                {userData.current.role === "manager" && (
                                    <li><button onClick={() => setNavPage(3)}>Manager Tab</button></li>
                                )}
                            </>
                        ) : userData.current.role === "admin" ? (
                            <>
                                <li><button onClick={() => setNavPage(0)}>Add New User</button></li>
                                <li><button onClick={() => setNavPage(1)}>Edit User Account</button></li>
                                <li><button onClick={() => setNavPage(2)}>Delete User</button></li>
                            </>
                        ) : userData.current.role === "finance" ? (
                            <>
                                <li><button onClick={() => setNavPage(0)}>Submitted Claims</button></li>
                                <li><button onClick={() => setNavPage(1)}>Download Claims</button></li>
                            </>
                        ) : null}
                        <li><button onClick={Logout}>Logout</button></li>
                    </ul>
>>>>>>> 6d0b51ca5de2eea5cf3f413382346c1dc1410804
                </nav>
                <div className={`lang-dropdown ${dropdownOpen ? "open" : ""}`} ref={dropdownRef}>
                    <button onClick={toggleDropdown}>
                        EN-UK
                        <svg className={`arrow ${dropdownOpen ? "rotated" : ""}`} width="14" height="14" viewBox="0 0 24 24">
                            <path d="M7 10l5 5 5-5z" fill="currentColor" />
                        </svg>
                    </button>
                    {dropdownOpen && (
                        <ul className="lang-dropdown-menu">
                            <li data-value="EN-UK">EN-UK</li>
                            <li data-value="EN-US">EN-US</li>
                        </ul>
                    )}
                </div>
                <button className="modeBtn" onClick={changeColorMode}>
                    <img src={mode} className="modeImg" alt="DarkMode image" />
                </button>
            </header>

            <main className='main-content'>
                {
                    page === 0 ? (
                        <Login setPage={setPage} userData={userData} colourMode={colourMode} />
                    ) : page === 1 ? (
                        <Admin userData={userData} colourMode={colourMode} navPage={navPage} setNavPage={setNavPage} page={page}/>
                    ) : page === 2 ? (
                        <Finance userData={userData} colourMode={colourMode} navPage={navPage} />
                    ) : page === 3 ? (
                        <EmployeeAndManager userData={userData} colourMode={colourMode} navPage={navPage} setNavPage={setNavPage} />
                    ) : (
                        <div>
                            An Error has Occurred!
                        </div>
                    )
                }
            </main>

            <footer>
                <small>&copy; {(new Date).getFullYear()} J. Alam, V. Malkova, M. Nelson, K. Kumar, I. Hussain. All rights reserved.</small>
            </footer>

        </div>
    );
}

export default App;
