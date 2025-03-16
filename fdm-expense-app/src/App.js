import logo from './images/logo1.png';
import mode from './images/mode.png';
import './App.css';
import {useState, useEffect} from 'react';
import Login from "./Login";
import Admin from "./Admin";
import Finance from "./Finance";
import Employee from "./Employee";

function App() {

    const [page, setPage] = useState(0);
    const [navPage, setNavPage] = useState(0);
    const [colourMode, setColourMode] = useState("lightMode");
    const [userData, setUserData] = useState({});

    // Test -----------------
    useEffect(() => {
        setPage( 3);
        userData.role = "manager";
        setNavPage(1);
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
        // add a pop-up #'##################################################
        setPage(0);
        setNavPage(0);
        setUserData({});
    }

  return (
    <div className={colourMode}>
      <header className="header">
        <img src={logo} className="logo" alt="logo" />
        <nav>
            <ul className={`nav`}>
                {userData.role === "manager" || userData.role === "employee" ? (
                    <>
                        <li><button>Submitted Claims</button></li>
                        <li><button>Unsubmitted Claims</button></li>
                        {userData.role === "manager" ? (
                            <li><button>approved Claims</button></li>
                        ) : (<></>)}
                    </>
                ) : userData.role === "admin" ? (
                    <>
                        <li><button>Submitted Claims</button></li>
                        <li><button>Unsubmitted Claims</button></li>
                    </>
                ) : (<></>)}
                <li><button onClick={Logout}>Logout</button></li>
            </ul>
        </nav>
        <select>
            <option>EN-UK</option>
            <option>EN-US</option>
        </select>
        <button className={`modeButton`} onClick={changeColorMode}><img src={mode} className="modeImg" alt="DarkMode image" /></button>
      </header>

      <main className={colourMode}>
          {
            page === 0 ? (
                <Login setPage={setPage} userData={userData} setUserData={setUserData} colourMode={colourMode} />
            ) : page === 1 ? (
                <Admin userData={userData} colourMode={colourMode} navPage={navPage} setNavPage={setNavPage} />
            ) : page === 2 ? (
                <Finance userData={userData} colourMode={colourMode} />
            ) : page === 3 ? (
                <Employee userData={userData} colourMode={colourMode} navPage={navPage} setNavPage={setNavPage} />
            ) : (
                <div>
                    An Error has Occurred!
                </div>
            )
          }
      </main>

      <footer className={colourMode}>
          <small>&copy; {(new Date).getFullYear()} J. Alam, V. Malkova, M. Nelson, K. Kumar, I. Hussain, O. Kanisirin. All rights reserved.</small>
      </footer>

    </div>
  );
}

export default App;
