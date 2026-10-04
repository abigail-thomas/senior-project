import { useState } from 'react'
import {BrowserRouter, Routes, Route} from 'react-router-dom'
import './App.css'
import NavBar from './components/NavBar.jsx'
import Home from './pages/Home.jsx'
import AuthPage from './pages/AuthPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import Footer from './components/Footer.jsx'
import BudgetPage from './pages/BudgetPage.jsx'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem('authToken'))
  )

  return (
    <BrowserRouter>
    <NavBar 
        isAuthenticated={isAuthenticated}
        setIsAuthenticated={setIsAuthenticated}
    />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" 
        element={<AuthPage setIsAuthenticated={setIsAuthenticated} />} />
        <Route path="/signup" 
        element={<SignUpPage setIsAuthenticated={setIsAuthenticated} />} />
        <Route path="/budget" element={<BudgetPage />} />
      </Routes>

      <Footer/>

    </BrowserRouter>

)
}

export default App
