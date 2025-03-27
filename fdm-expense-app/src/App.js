import logo from './images/logo1.png';
import mode from './images/mode.png';
import menu from './images/menu.png';
import './styles/App.css';
import { useState, useEffect, useRef } from "react";
import Login from "./Login";
import Admin from "./Admin";
import Finance from "./Finance";
import Employee from "./Employee";

function App() {

    const [page, setPage] = useState(0);
    const [navPage, setNavPage] = useState(0);
    const [colourMode, setColourMode] = useState("lightMode");
    const [userData, setUserData] = useState({});
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [navbarOpen, setNavbarOpen] = useState(false);

    const dropdownRef = useRef(null);

    // Test -----------------
    useEffect(() => {
        setPage(3);
        setUserData(prev => ({ ...prev, role: "manager" }));
        setNavPage(0);
    }, [])
    
    // Test end ------------------

    const changeColorMode = () => {
        if (colourMode === "lightMode") {
            setColourMode("darkMode");
        } else {
            setColourMode("lightMode");
        }
    }

    const Logout = () => {
        window.confirm("Are you sure you want to logout?")
        setPage(0);
        setNavPage(0);
        setUserData({});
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

            <button className="menuBtn" onClick={() => setNavbarOpen(!navbarOpen)}>
                <img src={menu} alt="menu" />
            </button>
            <nav className={`nav-box ${navbarOpen ? 'open' : ''}`}>
                <ul>
                    {userData.role === "manager" || userData.role === "employee" ? (
                        <>
                            <li><button onClick={() => setNavPage(0)}>Submitted Claims</button></li>
                            <li><button onClick={() => setNavPage(1)}>Unsubmitted Claims</button></li>
                            {userData.role === "manager" && (
                                <li><button onClick={() => setNavPage(3)}>Manager Tab</button></li>
                            )}
                        </>
                    ) : userData.role === "admin" ? (
                        <>
                            <li><button onClick={() => setNavPage(0)}>Add New User</button></li>
                            <li><button onClick={() => setNavPage(1)}>Edit User Account</button></li>
                        </>
                    ) : null}
                    <li><button onClick={Logout}>Logout</button></li>
                </ul>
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
                <Login setPage={setPage} userData={userData} setUserData={setUserData} colourMode={colourMode} />
            ) : page === 1 ? (
                <Admin userData={userData} colourMode={colourMode} navPage={navPage} setNavPage={setNavPage} page={page}/>
            ) : page === 2 ? (
                <Finance userData={userData} colourMode={colourMode} />
            ) : page === 3 ? (
                <Employee userData={userData} colourMode={colourMode} navPage={navPage} setNavPage={setNavPage} />
            ) : page === 4 ? (
                <Employee userData={userData} colourMode={colourMode} navPage={navPage} setNavPage={setNavPage} />
            ) : (
                <div>
                    An Error has Occurred!
                </div>
            )
          }
      </main>

      <footer>
          <small>&copy; {(new Date).getFullYear()} J. Alam, V. Malkova, M. Nelson, K. Kumar, I. Hussain, O. Kanisirin. All rights reserved.</small>
      </footer>

    </div>
  );
}

export default App;
