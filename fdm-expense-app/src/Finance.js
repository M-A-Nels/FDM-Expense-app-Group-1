import './App.css';
import axios from "axios";
import {useEffect, useState} from "react";
import logo from "./images/logo1.png";


function Finance({page,setPage,userData,setUserData}) {
    return (
        <div>
            <header>
                <img src={logo} className="logo" alt="logo" />
                <nav>

                </nav>
            </header>
        </div>
    );
}

export default Finance;