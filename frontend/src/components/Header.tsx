import React from 'react'
import { Link } from 'react-router-dom'

export default function Header(){
  return (
    <header className="app-header">
      <div className="container">
        <div className="brand">Car Rental</div>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/manager">Gerente</Link>
          <Link to="/renter">Locatário</Link>
        </nav>
      </div>
    </header>
  )
}
