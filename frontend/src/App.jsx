import { useState } from 'react'
import {BrowserRouter, Routes, Route} from 'react-router-dom'
import './App.css'
import NavBar from './components/NavBar.jsx'
import ScrollUp from './components/ScrollUp.jsx'
import Home from './pages/Home.jsx'
import AuthPage from './pages/AuthPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import ViewDetails from "./pages/ViewDetails.jsx";
import Footer from './components/Footer.jsx'
import BudgetPage from './pages/BudgetPage.jsx'
import Browse from './pages/Browse.jsx'
import CompareCities from './pages/CompareCities.jsx'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem('authToken'))
  )

  const [displayName, setDisplayName] = useState(localStorage.getItem('username') || '')

  return (
      <div >


    <BrowserRouter>
    <NavBar 
        isAuthenticated={isAuthenticated}
        setIsAuthenticated={setIsAuthenticated}
        username={displayName}
        setUsername={setDisplayName}
    />
    <ScrollUp/>
      <Routes>
        <Route path="/" element={<Home isAuthenticated={isAuthenticated} />}  />

          <Route path="/budget" element={isAuthenticated ? <BudgetPage  /> : <AuthPage setIsAuthenticated={setIsAuthenticated} />} />
          <Route path="/browse" element={isAuthenticated ? <Browse  /> : <AuthPage setIsAuthenticated={setIsAuthenticated} />} />
          <Route path="/dashboard" element={isAuthenticated ? <DashboardPage username={displayName} /> : <AuthPage setIsAuthenticated={setIsAuthenticated} setDisplayName={setDisplayName} />} />
          <Route path="/compare" element={isAuthenticated ? <CompareCities  /> : <AuthPage setIsAuthenticated={setIsAuthenticated}  />} />

          <Route
            path="/auth"
            element={
                <AuthPage setIsAuthenticated={setIsAuthenticated} setDisplayName={setDisplayName} />
            }
        />

        <Route
            path="/signup"
            element={
                <SignUpPage setIsAuthenticated={setIsAuthenticated} setDisplayName={setDisplayName} />
            }
        />

        <Route
            path="/profile"
            element={
                isAuthenticated
                    ? <ProfilePage setDisplayName={setDisplayName} />
                    : <AuthPage setIsAuthenticated={setIsAuthenticated} setDisplayName={setDisplayName} />
            }
        />

          <Route
              path="/city/:placeId"
              element={

                  isAuthenticated
                  ?
                  <ViewDetails setDisplayName={setDisplayName} />
                  : <AuthPage setIsAuthenticated={setIsAuthenticated} setDisplayName={setDisplayName} />
          }
          />
      </Routes>

      <Footer/>

    </BrowserRouter>
      </div>

)
}

export default App
