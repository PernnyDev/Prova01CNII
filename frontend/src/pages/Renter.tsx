import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useLocation } from 'react-router-dom'

function useQuery(){
  return new URLSearchParams(useLocation().search)
}

export default function Renter(){
  const [vehicles, setVehicles] = useState<any[]>([])
  const [clients, setClients] = useState<any[]>([])
  const [rentals, setRentals] = useState<any[]>([])
  const [editingRental, setEditingRental] = useState<any | null>(null)
  const [editVehicleId, setEditVehicleId] = useState('')
  const [editStartDate, setEditStartDate] = useState('')
  const [editEndDate, setEditEndDate] = useState('')
  const [editTotal, setEditTotal] = useState('')

  const [vehicleId, setVehicleId] = useState('')
  const [clientRowKey, setClientRowKey] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [total, setTotal] = useState('')

  const query = useQuery()

  const load = () => {
    axios.get('/api/vehicles').then(r => setVehicles(r.data)).catch(() => setVehicles([]))
    axios.get('/api/clients').then(r => setClients(r.data)).catch(() => setClients([]))
    axios.get('/api/rentals').then(r => setRentals(r.data)).catch(() => setRentals([]))
  }

  const handleDeleteRental = async (id: string) => {
    if (!confirm('Remover locação?')) return
    try {
      await axios.delete(`/api/rentals/${id}`)
      load()
    } catch (err: any) {
      console.error('delete rental error', err)
      const message = err?.response?.data?.error || err.message || 'Erro ao remover locação'
      alert(message)
    }
  }

  useEffect(()=>{
    load()
    const clientFromQuery = query.get('client')
    if (clientFromQuery) setClientRowKey(clientFromQuery)
  }, [])

  const submitRental = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await axios.post('/api/rentals', { vehicleId, clientRowKey, startDate, endDate, total })
      alert('Locação criada')
      setVehicleId(''); setStartDate(''); setEndDate(''); setTotal('')
      load()
    } catch (err) { console.error(err); alert('Falha ao criar locação') }
  }

  const rentalsForClient = rentals.filter(r => !clientRowKey || r.clientRowKey === clientRowKey)

  return (
    <div className="container">
      <h2>Locatário</h2>

      <section className="card">
        <h3>Veículos</h3>
        <div className="grid-vehicles">
          {vehicles.map(v => (
            <div key={v.rowKey} className="vehicle-card">
              {v.imageUrl ? <img src={v.imageUrl} alt=""/> : <div className="noimg">Sem imagem</div>}
              <div className="vehicle-info">{v.brand} {v.model} <div className="meta">{v.year}</div></div>
            </div>
          ))}
        </div>
      </section>

      <section className="card mt">
        <h3>Fazer Locação</h3>
        <form onSubmit={submitRental} className="form">
          <label>Veículo</label>
          <select value={vehicleId} onChange={e => setVehicleId(e.target.value)}>
            <option value="">-- selecione veículo --</option>
            {vehicles.map(v => <option key={v.rowKey} value={v.rowKey}>{v.brand} {v.model}</option>)}
          </select>

          <label>Cliente</label>
          <select value={clientRowKey} onChange={e => setClientRowKey(e.target.value)}>
            <option value="">-- selecione cliente --</option>
            {clients.map(c => <option key={c.rowKey} value={c.rowKey}>{c.name}</option>)}
          </select>

          <label>Início</label>
          <input type="datetime-local" value={startDate} onChange={e => setStartDate(e.target.value)} required />
          <label>Fim</label>
          <input type="datetime-local" value={endDate} onChange={e => setEndDate(e.target.value)} required />
          <label>Total</label>
          <input value={total} onChange={e => setTotal(e.target.value)} placeholder="Total" required />
          <button className="btn primary" type="submit">Criar Locação</button>
        </form>
      </section>

      <section className="card mt">
        <h3>Histórico de Locações</h3>
            {rentalsForClient.length === 0 ? <div className="muted">Nenhuma locação ainda.</div> : (
          <div className="rental-cards">
            {rentalsForClient.map(r => {
              const veh = vehicles.find(v => v.rowKey === r.vehicleId)
              return (
                <div key={r.rowKey} className="rental-card">
                  <div className="rental-top"><strong>{r.rowKey}</strong> <span className="meta">{r.status}</span></div>
                  <div className="rental-body">
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      {veh && (veh.imageUrl ? <img src={veh.imageUrl} className="thumb" alt="" /> : <div className="thumb placeholder" />)}
                      <div>
                        <div><strong>{veh ? `${veh.brand} ${veh.model}` : r.vehicleId}</strong></div>
                        <div className="meta">{veh ? veh.plate : ''}</div>
                      </div>
                    </div>
                    <div style={{ marginTop:8 }}><strong>Período:</strong> {r.startDate} → {r.endDate}</div>
                    <div><strong>Data locação:</strong> {r.createdAt || r._ts || ''}</div>
                    <div><strong>Total:</strong> {r.total}</div>
                  </div>
                  <div className="rental-actions">
                    {r.status !== 'finalized' && (
                      <>
                        <button className="btn" onClick={() => {
                          setEditingRental(r)
                          setEditVehicleId(r.vehicleId)
                          setEditStartDate(r.startDate)
                          setEditEndDate(r.endDate)
                          setEditTotal(String(r.total))
                        }}>Editar</button>
                        <button className="btn" onClick={async ()=>{ await handleDeleteRental(r.rowKey) }}>Excluir</button>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {editingRental && (
          <div className="modal">
            <div className="modal-content">
              <h4>Editar Locação {editingRental.rowKey}</h4>
              <form onSubmit={async (e) => {
                e.preventDefault()
                try {
                  await axios.put(`/api/rentals/${editingRental.rowKey}`, { vehicleId: editVehicleId, startDate: editStartDate, endDate: editEndDate, total: editTotal })
                  setEditingRental(null)
                  load()
                } catch (err) { console.error(err); alert('Falha ao atualizar') }
              }}>
                <select value={editVehicleId} onChange={e => setEditVehicleId(e.target.value)}>
                  <option value="">-- selecione veículo --</option>
                  {vehicles.map(v => <option key={v.rowKey} value={v.rowKey}>{v.brand} {v.model} - {v.plate}</option>)}
                </select>
                <input type="datetime-local" value={editStartDate} onChange={e => setEditStartDate(e.target.value)} />
                <input type="datetime-local" value={editEndDate} onChange={e => setEditEndDate(e.target.value)} />
                <input value={editTotal} onChange={e => setEditTotal(e.target.value)} />
                <div style={{ marginTop:8 }}>
                  <button className="btn primary" type="submit">Salvar</button>
                  <button type="button" className="btn" onClick={() => setEditingRental(null)}>Cancelar</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
