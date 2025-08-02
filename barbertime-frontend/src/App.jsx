import { useState, useEffect } from 'react'
import WelcomeScreen from './components/WelcomeScreen.jsx'
import ClientLogin from './components/ClientLogin.jsx'
import ClientDashboard from './components/ClientDashboard.jsx'
import BarberLogin from './components/BarberLogin.jsx'
import BarberDashboard from './components/BarberDashboard.jsx'
import AdminDashboard from './components/AdminDashboard.jsx'
import './App.css'

function App() {
  const [currentScreen, setCurrentScreen] = useState('welcome')
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Verificar se há um usuário logado
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    
    if (token && savedUser) {
      try {
        const userData = JSON.parse(savedUser)
        setUser(userData)
        
        if (userData.tipo === 'cliente') {
          setCurrentScreen('client-dashboard')
        } else if (userData.tipo === 'barbeiro') {
          setCurrentScreen('barber-dashboard')
        } else if (userData.tipo === 'admin') {
          setCurrentScreen('admin-dashboard')
        }
      } catch (error) {
        console.error('Erro ao carregar dados do usuário:', error)
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }
    }
  }, [])

  const handleUserTypeSelect = (userType) => {
    if (userType === 'cliente') {
      setCurrentScreen('client-login')
    } else if (userType === 'barbeiro') {
      setCurrentScreen('barber-login')
    }
  }

  const handleLogin = (userData) => {
    setUser(userData)
    
    if (userData.tipo === 'cliente') {
      setCurrentScreen('client-dashboard')
    } else if (userData.tipo === 'barbeiro') {
      setCurrentScreen('barber-dashboard')
    } else if (userData.tipo === 'admin') {
      setCurrentScreen('admin-dashboard')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setCurrentScreen('welcome')
  }

  const handleBack = () => {
    setCurrentScreen('welcome')
  }

  switch (currentScreen) {
    case 'welcome':
      return <WelcomeScreen onUserTypeSelect={handleUserTypeSelect} />
    
    case 'client-login':
      return <ClientLogin onBack={handleBack} onLogin={handleLogin} />
    
    case 'client-dashboard':
      return <ClientDashboard user={user} onLogout={handleLogout} />
    
    case 'barber-login':
      return <BarberLogin onBack={handleBack} onLogin={handleLogin} />
    
    case 'barber-dashboard':
      return <BarberDashboard user={user} onLogout={handleLogout} />
    
    case 'admin-dashboard':
      return <AdminDashboard user={user} onLogout={handleLogout} />
    
    default:
      return <WelcomeScreen onUserTypeSelect={handleUserTypeSelect} />
  }
}

export default App
