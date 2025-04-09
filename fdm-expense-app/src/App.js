import logo from './images/logo1.png';
import mode from './images/mode.png';
import menu from './images/menu.png';
import './styles/App.css';
import './styles/Colours.css';
import './styles/PopUp.css'
import { useState, useEffect, useRef } from "react";
import Login from "./Login";
import Admin from "./Admin";
import Finance from "./Finance";
import EmployeeAndManager from "./EmployeeAndManager";
import Modal from 'react-modal';
import LanguagePack from "./Languages.json";

function App() {

    const [page, setPage] = useState(0);
    const [navPage, setNavPage] = useState(0);
    const [colourMode, setColourMode] = useState("lightMode");
    const userData= useRef({});
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [navbarOpen, setNavbarOpen] = useState(false);
    const [logOutPopupOpen, setLogOutPopupOpen] = useState(false);
    const [pageLanguage, setPageLanguage] = useState(LanguagePack['EN-UK']);
    const [selectedLanguage, setSelectedLanguage] = useState("EN-UK");

    const dropdownRef = useRef(null);

    useEffect(() => {
        setPageLanguage(LanguagePack[selectedLanguage]);
    },[selectedLanguage]);

    useEffect(() => {
        setTimeout(() => {
            setPageLanguage(LanguagePack[selectedLanguage]);
        },1000)
    },[selectedLanguage]);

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
        setLogOutPopupOpen(true);
        //const logout = window.confirm("Are you sure you want to logout?");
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

    const logOutAnswer = (b) => {
        setLogOutPopupOpen(false);
        if (b) {
            setPage(0);
            setNavPage(0);
            userData.current = {};
            setIsLoggedIn(false);
            setNavbarOpen(false);
        }
    }

    const logOutPopupStyle = {
        overlay: {
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
        },
        content: {
            top: '12rem',
            left: '50%',
            right: 'auto',
            bottom: 'auto',
            transform: 'translate(-50%, -50%)',
            padding: '2rem',
            border: '4px solid',
            borderRadius: '12px',
            borderColor: 'var(--dark-white)',
            backgroundColor: 'var(--black)',
            opacity: '0.96',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
            maxWidth: '500px',
            width: '100%',
            justifyItems: 'center',
        },
    };

    return (
        <div className={`${colourMode} ${navbarOpen ? 'open' : ''}`}>
            <header className={`main-header ${navbarOpen ? 'open' : ''}`}>
                <img src={logo} className="logo" alt="logo" />
                {userData.current.role && (
                    <button className="menuBtn" onClick={() => setNavbarOpen(!navbarOpen)}>
                        <img src={menu} alt={!pageLanguage ? "" : pageLanguage["Menu"]} />
                    </button>
                )}
                <nav className={`nav-box ${navbarOpen ? 'open' : ''}`}>
                    {isLoggedIn && (
                        <ul>
                            {userData.current.role === "manager" || userData.current.role === "employee" ? (
                                <>
                                    <li onClick={() => setNavPage(0)} className={navPage === 0 ? "currentPage" : ""}>
                                        <button>{!pageLanguage ? "" : pageLanguage["Add Claim"]}</button>
                                    </li>
                                    <li onClick={() => setNavPage(1)} className={navPage === 1 ? "currentPage" : ""}>
                                        <button>{!pageLanguage ? "" : pageLanguage["Unsubmitted Claims"]}</button>
                                    </li>
                                    <li onClick={() => setNavPage(2)} className={navPage === 2 ? "currentPage" : ""}>
                                        <button>{!pageLanguage ? "" : pageLanguage["Submitted Claims"]}</button>
                                    </li>
                                    {userData.current.role === "manager" && (
                                        <li onClick={() => setNavPage(3)} className={navPage === 3 ? "currentPage" : ""}>
                                            <button>{!pageLanguage ? "" : pageLanguage["Manager"]}</button>
                                        </li>
                                    )}
                                </>
                            ) : userData.current.role === "admin" ? (
                                <>
                                    <li onClick={() => setNavPage(0)} className={navPage === 0 ? "currentPage" : ""}>
                                        <button>{!pageLanguage ? "" : pageLanguage["Add New User"]}</button>
                                    </li>
                                    <li onClick={() => setNavPage(1)} className={navPage === 1 ? "currentPage" : ""}>
                                        <button>{!pageLanguage ? "" : pageLanguage["Edit User Account"]}</button>
                                    </li>
                                    <li onClick={() => setNavPage(2)} className={navPage === 2 ? "currentPage" : ""}>
                                        <button>{!pageLanguage ? "" : pageLanguage["Delete User"]}</button>
                                    </li>
                                </>
                            ) : userData.current.role === "finance" ? (
                                <>
                                    <li onClick={() => setNavPage(0)} className={navPage === 0 ? "currentPage" : ""}>
                                        <button>{!pageLanguage ? "" : pageLanguage["Submitted Claims"]}</button>
                                    </li>
                                    <li onClick={() => setNavPage(1)} className={navPage === 1 ? "currentPage" : ""}>
                                        <button>{!pageLanguage ? "" : pageLanguage["Download Claims"]}</button>
                                    </li>
                                </>
                            ) : null}
                            <li onClick={Logout}><button>{!pageLanguage ? "" : pageLanguage["Logout"]}</button></li>
                            <Modal isOpen={logOutPopupOpen} onRequestClose={() => setLogOutPopupOpen(false)} contentLabel="Log out pop up" style={logOutPopupStyle}>
                                <p className={'popup-txt'}>{!pageLanguage ? "" : pageLanguage["Are you sure you want to log out?"]}</p>
                                <button className={'popup-txt p-1'} onClick={() => logOutAnswer(true)}>{!pageLanguage ? "" : pageLanguage["Yes"]}</button>
                                <button className={'popup-txt p-1'} onClick={() => logOutAnswer(false)}>{!pageLanguage ? "" : pageLanguage["No"]}</button>
                            </Modal>
                        </ul>
                    )}
                </nav>
                <div className={`lang-dropdown ${dropdownOpen ? "open" : ""}`} ref={dropdownRef}>
                    <button onClick={toggleDropdown}>
                        {selectedLanguage}
                        <svg className={`arrow ${dropdownOpen ? "rotated" : ""}`} width="14" height="14" viewBox="0 0 24 24">
                            <path d="M7 10l5 5 5-5z" fill="currentColor" />
                        </svg>
                    </button>
                    {dropdownOpen && (
                        <ul className="lang-dropdown-menu">
                            <li onClick={() => { setSelectedLanguage("EN-UK") }} data-value="EN-UK">EN-UK</li>
                            <li onClick={() => { setSelectedLanguage("EN-US") }} data-value="EN-US">EN-US</li>
                            <li onClick={() => { setSelectedLanguage("EN-CA") }} data-value="EN-CA">EN-CA</li>
                            <li onClick={() => { setSelectedLanguage("FR-CA") }} data-value="FR-CA">FR-CA</li>
                            <li onClick={() => { setSelectedLanguage("EN-AU") }} data-value="EN-AU">EN-AU</li>
                            <li onClick={() => { setSelectedLanguage("EN-NZ") }} data-value="EN-NZ">EN-NZ</li>
                            <li onClick={() => { setSelectedLanguage("EN-SG") }} data-value="EN-SG">EN-SG</li>
                            <li onClick={() => { setSelectedLanguage("EN-MY") }} data-value="EN-MY">EN-MY</li>
                            <li onClick={() => { setSelectedLanguage("EN-HK") }} data-value="EN-HK">EN-HK</li>
                            <li onClick={() => { setSelectedLanguage("DE") }} data-value="DE">DE</li>
                            <li onClick={() => { setSelectedLanguage("POL") }} data-value="POL">POL</li>
                            <li onClick={() => { setSelectedLanguage("中文") }} data-value="中文">中文</li>
                        </ul>
                    )}
                </div>
                <button className="modeBtn" onClick={changeColorMode}>
                    <img src={mode} className="modeImg" alt={!pageLanguage ? "" : pageLanguage["DarkMode image"]} />
                </button>
            </header>

            <main className='main-content'>
                {
                    page === 0 ? (
                        <Login setPage={setPage} userData={userData} colourMode={colourMode} pageLanguage={pageLanguage} />
                    ) : page === 1 ? (
                        <Admin userData={userData} colourMode={colourMode} navPage={navPage} setNavPage={setNavPage} page={page} pageLanguage={pageLanguage} />
                    ) : page === 2 ? (
                        <Finance userData={userData} colourMode={colourMode} navPage={navPage} pageLanguage={pageLanguage} />
                    ) : page === 3 ? (
                        <EmployeeAndManager userData={userData} colourMode={colourMode} navPage={navPage} setNavPage={setNavPage} pageLanguage={pageLanguage} />
                    ) : (
                        <div>
                            {!pageLanguage ? "" : pageLanguage["An Error has Occurred!"]}
                        </div>
                    )
                }
            </main>

            <footer>
                <small>&copy; {(new Date).getFullYear()} "J. Alam, V. Malkova, M. Nelson, K. Kumar, I. Hussain. All rights reserved."</small>
            </footer>
        </div>
    );
}

export default App;
