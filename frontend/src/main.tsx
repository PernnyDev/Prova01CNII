import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Manager from './pages/Manager'
import Renter from './pages/Renter'
import Home from './pages/Home'
import Header from './components/Header'
import Footer from './components/Footer'
import './styles.css'

function App() {
  return (
    <BrowserRouter>
      <Header />
      <main style={{ minHeight: '70vh' }}>
        <Routes>
          <Route path="/manager" element={<Manager/>} />
          <Route path="/renter" element={<Renter/>} />
          <Route path="/" element={<Home/>} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
