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
    const [colourMode, setColourMode] = useState("lightMode");
    const [userData, setUserData] = useState({});
    userData.role = "manager";

    const changeColorMode = () => {
        if (colourMode === "lightMode") {
            setColourMode("darkMode");
        } else {
            setColourMode("lightMode");
        }
    }

  return (
    <div className={colourMode}>
      <header className="header">
        <img src={logo} className="logo" alt="logo" />

        {userData.role === "employee" ? (
            <nav>
                <ul className={`nav`}>
                    <li><button>Submitted Claims</button></li>
                    <li><button>Unsubmitted Claims</button></li>
                </ul>
            </nav>
        ) : userData.role === "manager" ? (
            <nav >
                <ul className={`nav`}>
                    <li><button>Submitted Claims</button></li>
                    <li><button>Unsubmitted Claims</button></li>
                    <li><button>approved Claims</button></li>
                </ul>
            </nav>
        ) : (
            <></>
        )}
        <select>
            <option>EN-UK</option>
            <option>EN-US</option>
        </select>
        <button className={`modeButton`} onClick={changeColorMode}><img src={mode} className="modeImg" alt="DarkMode image" /></button>
      </header>

      <main className={colourMode}>
          {
            page === 0 ? (
                <Login page={page} setPage={setPage} userData={userData} setUserData={setUserData} colourMode={colourMode} setColourMode={setColourMode} />
            ) : page === 1 ? (
                <Admin page={page} setPage={setPage} userData={userData} setUserData={setUserData} colourMode={colourMode} setColourMode={setColourMode} />
            ) : page === 2 ? (
                <Finance page={page} setPage={setPage} userData={userData} setUserData={setUserData} colourMode={colourMode} setColourMode={setColourMode} />
            ) : page === 3 ? (
                <Employee page={page} setPage={setPage} userData={userData} setUserData={setUserData} colourMode={colourMode} setColourMode={setColourMode} />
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
