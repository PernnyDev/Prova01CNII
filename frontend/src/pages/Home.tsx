import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Home(){
  const [clients, setClients] = useState<any[]>([])
  const [selectedClient, setSelectedClient] = useState('')
  const navigate = useNavigate()

  useEffect(()=>{
    axios.get('/api/clients').then(r=>setClients(r.data)).catch(()=>setClients([]))
  },[])

  return (
    <div className="home container">
      <h1>Bem-vindo ao Car Rental</h1>
      <p>Escolha seu perfil:</p>
      <div className="profiles">
        <button className="btn primary" onClick={()=>navigate('/manager')}>Sou Gerente</button>
        <select className="client-select" value={selectedClient} onChange={e=>setSelectedClient(e.target.value)}>
          <option value="">-- selecionar cliente --</option>
          {clients.map(c => <option key={c.rowKey} value={c.rowKey}>{c.name}</option>)}
        </select>
        <button className="btn" disabled={!selectedClient} onClick={()=>navigate(`/renter?client=${encodeURIComponent(selectedClient)}`)}>Entrar como Locatário</button>
      </div>
    </div>
  )
}
