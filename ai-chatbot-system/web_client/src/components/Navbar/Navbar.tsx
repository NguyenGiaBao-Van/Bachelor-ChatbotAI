import React from 'react'
import logo from "../assets/img/chatbot_icon.jpg"
import { Link } from "react-router-dom"
import "./Navbar.css"

const Navbar = () => {
  return (
    <div className="navbar">
      <div className="nav-logo">
        <Link to="/">
            <img src={logo} alt="Logo of Chatbot" />
        </Link>
      </div>
      
    </div>
  )
}

export default Navbar
