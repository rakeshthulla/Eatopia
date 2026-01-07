import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AuthPage from "./Home";
import "./Home.css";
import "./Login.css";
import "./Register.css";
import "./Solutions.css";
import "./About.css";
import "./Goal.css";
import "./Loginhome.css";
import "./Imageup.css";
import "./Userdet.css";
import "./Textc.css";
import "./Dietc.css";
import "./Legal.css";
import Home from "./Home";
import Solutions from "./Solutions";
import Login from "./Login";
import About from "./About";
import Register from "./Register";
import Goal from "./Goal";
import Loginhome from "./Loginhome";
import Imageup from "./Imageup";
import Userdet from "./Userdet";
import Textc from "./Textc";
import Dietc from "./Dietc";
import ScrollToTop from "./ScrollToTop"; 
import Terms from "./Terms"; 
import Privacy from "./Privacy";
import ProtectedRoute from "./ProtectedRoute"; 
function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="App">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<AuthPage />} />
          <Route path="/Home" element={<Home />} />
          <Route path="/solutions" element={<Solutions />} />
          <Route path="/Login" element={<Login />} />
          <Route path="/About" element={<About />} />
          <Route path="/Register" element={<Register />} />
          <Route path="/Terms" element={<Terms />} />
          <Route path="/Privacy" element={<Privacy/>} />
          
          {/* Protected Routes - Require Authentication */}
          <Route path="/Goal" element={<ProtectedRoute><Goal /></ProtectedRoute>} />
          <Route path="/Loginhome" element={<ProtectedRoute><Loginhome /></ProtectedRoute>} />
          <Route path="/Imageup" element={<ProtectedRoute><Imageup /></ProtectedRoute>} />
          <Route path="/Userdet" element={<ProtectedRoute><Userdet /></ProtectedRoute>} />
          <Route path="/Textc" element={<ProtectedRoute><Textc /></ProtectedRoute>} />
          <Route path="/Dietc" element={<ProtectedRoute><Dietc /></ProtectedRoute>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
