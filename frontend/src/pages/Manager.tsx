import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Manager() {
  const [vehicles, setVehicles] = useState<any[]>([])
  const [clients, setClients] = useState<any[]>([])
  const [rentals, setRentals] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'vehicles'|'clients'|'rentals'>('vehicles')
  const [activeSubtab, setActiveSubtab] = useState<'all'|'byClient'>('all')
  const [filterClient, setFilterClient] = useState('')
  const [editingRental, setEditingRental] = useState<any | null>(null)
  const [editVehicleId, setEditVehicleId] = useState('')
  const [editStartDate, setEditStartDate] = useState('')
  const [editEndDate, setEditEndDate] = useState('')
  const [editTotal, setEditTotal] = useState('')

  // vehicle form state
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [year, setYear] = useState('')
  const [plate, setPlate] = useState('')
  const [price, setPrice] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [editingVehicle, setEditingVehicle] = useState<any | null>(null)
  const [editBrand, setEditBrand] = useState('')
  const [editModel, setEditModel] = useState('')
  const [editYear, setEditYear] = useState('')
  const [editPlate, setEditPlate] = useState('')
  const [editPrice, setEditPrice] = useState('')
  const [editPhoto, setEditPhoto] = useState<File | null>(null)

  // current user (simple identifier used for createdBy/updatedBy)
  const [currentUser, setCurrentUser] = useState('Gerente')

  // client form state
  const [cname, setCname] = useState('')
  const [cemail, setCemail] = useState('')
  const [cphone, setCphone] = useState('')
  const [editingClient, setEditingClient] = useState<any | null>(null)
  const [editCname, setEditCname] = useState('')
  const [editCemail, setEditCemail] = useState('')
  const [editCphone, setEditCphone] = useState('')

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

  useEffect(() => { load() }, [])

  const submitVehicle = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const fd = new FormData()
      fd.append('brand', brand)
      fd.append('model', model)
      fd.append('year', year)
      fd.append('plate', plate)
      fd.append('price', price)
      fd.append('currentUser', currentUser)
      if (photo) fd.append('photo', photo)
      await axios.post('/api/vehicles', fd)
      setBrand(''); setModel(''); setYear(''); setPlate(''); setPrice(''); setPhoto(null)
      load()
      alert('Veículo cadastrado com sucesso')
    } catch (err) {
      console.error(err)
      alert('Falha ao cadastrar veículo')
    }
  }

  const submitClient = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await axios.post('/api/clients', { name: cname, email: cemail, phone: cphone, currentUser })
      setCname(''); setCemail(''); setCphone('')
      load()
      alert('Cliente cadastrado')
    } catch (err) {
      console.error(err)
      alert('Falha ao cadastrar cliente')
    }
  }

  return (
    <div className="page-container">
      <h2>Gerenciamento</h2>
      <div style={{ marginBottom: 8 }}>
        <label style={{ marginRight: 8 }}>Usuario atual:</label>
        <input value={currentUser} onChange={e => setCurrentUser(e.target.value)} />
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'vehicles' ? 'active' : ''}`} onClick={() => setActiveTab('vehicles')}>Veículos</button>
        <button className={`tab ${activeTab === 'clients' ? 'active' : ''}`} onClick={() => setActiveTab('clients')}>Clientes</button>
        <button className={`tab ${activeTab === 'rentals' ? 'active' : ''}`} onClick={() => setActiveTab('rentals')}>Locações</button>
      </div>

      <div className="grid">
        {activeTab === 'vehicles' && (
          <section className="card">
            <h3>Veículos</h3>
            {vehicles.length === 0 ? <div className="muted">Nenhum veículo cadastrado ainda.</div> : (
            <ul className="list">
              {vehicles.map(v => (
                <li key={v.rowKey} className="list-item vehicle-row">
                  {v.imageUrl ? <img src={v.imageUrl} alt="" className="thumb" /> : <div className="thumb placeholder" />}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div><strong>{v.brand} {v.model}</strong></div>
                      <div>
                        <button className="btn" onClick={() => {
                          setEditingVehicle(v)
                          setEditBrand(v.brand||'')
                          setEditModel(v.model||'')
                          setEditYear(v.year||'')
                          setEditPlate(v.plate||'')
                          setEditPrice(v.price||'')
                        }}>Editar</button>
                        <button className="btn" onClick={async ()=>{
                          if (!confirm('Remover veículo?')) return
                          try {
                            await axios.delete(`/api/vehicles/${v.rowKey}`)
                            load()
                          } catch (err:any) { alert(err?.response?.data?.error || 'Erro ao remover veículo') }
                        }}>Excluir</button>
                      </div>
                    </div>
                    <div className="meta">{v.year} • {v.plate}</div>
                    <div className="meta small">Cadastrado por: {v.createdBy || v.created_by || '—'} {v.createdAt ? `em ${new Date(v.createdAt).toLocaleString()}` : ''}</div>
                    <div className="meta small">Última alteração: {v.updatedBy || v.updated_by || '—'} {v.updatedAt ? `em ${new Date(v.updatedAt).toLocaleString()}` : ''}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <h4 className="mt">Cadastrar Veículo</h4>
          <form onSubmit={submitVehicle} className="form">
            <input placeholder="Marca" value={brand} onChange={e => setBrand(e.target.value)} required />
            <input placeholder="Modelo" value={model} onChange={e => setModel(e.target.value)} required />
            <input placeholder="Ano" value={year} onChange={e => setYear(e.target.value)} required />
            <input placeholder="Placa" value={plate} onChange={e => setPlate(e.target.value)} required />
            <input placeholder="Preço/dia" value={price} onChange={e => setPrice(e.target.value)} required />
            <input type="file" accept="image/*" onChange={e => setPhoto(e.target.files ? e.target.files[0] : null)} />
            <button className="btn primary" type="submit">Cadastrar Veículo</button>
          </form>
          </section>
        )}

        {activeTab === 'clients' && (
          <section className="card">
            <h3>Clientes</h3>
            {clients.length === 0 ? <div className="muted">Nenhum cliente cadastrado.</div> : (
            <ul className="list">
              {clients.map(c => (
                <li key={c.rowKey} className="list-item">
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <div>{c.name} <span className="meta">{c.email} • {c.phone}</span>
                      <div className="meta small">Cadastrado por: {c.createdBy || c.created_by || '—'} {c.createdAt ? `em ${new Date(c.createdAt).toLocaleString()}` : ''}</div>
                    </div>
                    <div>
                      <button className="btn" onClick={() => { setEditingClient(c); setEditCname(c.name||''); setEditCemail(c.email||''); setEditCphone(c.phone||'') }}>Editar</button>
                      <button className="btn" onClick={async ()=>{ if(!confirm('Remover cliente?')) return; try{ await axios.delete(`/api/clients/${c.rowKey}`); load() }catch(err:any){ alert(err?.response?.data?.error || 'Erro') } }}>Excluir</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

            <h4 className="mt">Cadastrar Cliente</h4>
            <form onSubmit={submitClient} className="form">
              <input placeholder="Nome" value={cname} onChange={e => setCname(e.target.value)} required />
              <input placeholder="Email" value={cemail} onChange={e => setCemail(e.target.value)} required />
              <input placeholder="Telefone" value={cphone} onChange={e => setCphone(e.target.value)} required />
              <button className="btn primary" type="submit">Cadastrar Cliente</button>
            </form>
            {editingClient && (
              <div className="modal">
                <div className="modal-content">
                  <h4>Editar Cliente {editingClient.rowKey}</h4>
                  <form onSubmit={async (e)=>{
                    e.preventDefault()
                    try{
                      await axios.put(`/api/clients/${editingClient.rowKey}`, { name: editCname, email: editCemail, phone: editCphone, currentUser })
                      setEditingClient(null)
                      load()
                    }catch(err){ console.error(err); alert('Falha ao atualizar cliente') }
                  }}>
                    <input value={editCname} onChange={e => setEditCname(e.target.value)} />
                    <input value={editCemail} onChange={e => setEditCemail(e.target.value)} />
                    <input value={editCphone} onChange={e => setEditCphone(e.target.value)} />
                    <div style={{ marginTop:8 }}>
                      <button className="btn primary" type="submit">Salvar</button>
                      <button type="button" className="btn" onClick={()=>setEditingClient(null)}>Cancelar</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </section>
        )}

        {editingVehicle && (
          <div className="modal">
            <div className="modal-content">
              <h4>Editar Veículo {editingVehicle.rowKey}</h4>
              <form onSubmit={async (e) => {
                e.preventDefault()
                try {
                  const fd = new FormData()
                  fd.append('brand', editBrand)
                  fd.append('model', editModel)
                  fd.append('year', editYear)
                  fd.append('plate', editPlate)
                  fd.append('price', editPrice)
                    fd.append('currentUser', currentUser)
                  if (editPhoto) fd.append('photo', editPhoto)
                  await axios.put(`/api/vehicles/${editingVehicle.rowKey}`, fd)
                  setEditingVehicle(null)
                  load()
                } catch (err) { console.error(err); alert('Falha ao atualizar veículo') }
              }}>
                <input value={editBrand} onChange={e => setEditBrand(e.target.value)} placeholder="Marca" />
                <input value={editModel} onChange={e => setEditModel(e.target.value)} placeholder="Modelo" />
                <input value={editYear} onChange={e => setEditYear(e.target.value)} placeholder="Ano" />
                <input value={editPlate} onChange={e => setEditPlate(e.target.value)} placeholder="Placa" />
                <input value={editPrice} onChange={e => setEditPrice(e.target.value)} placeholder="Preço/dia" />
                <input type="file" accept="image/*" onChange={e => setEditPhoto(e.target.files ? e.target.files[0] : null)} />
                <div style={{ marginTop:8 }}>
                  <button className="btn primary" type="submit">Salvar</button>
                  <button type="button" className="btn" onClick={() => setEditingVehicle(null)}>Cancelar</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'rentals' && (
          <section className="card mt wide">
            <h3>Locações</h3>
            <div className="subtabs">
              <button className={`subtab ${activeSubtab === 'all' ? 'active' : ''}`} onClick={() => setActiveSubtab('all')}>Todas (Gerente)</button>
              <button className={`subtab ${activeSubtab === 'byClient' ? 'active' : ''}`} onClick={() => setActiveSubtab('byClient')}>Por Locador</button>
            </div>

            {activeSubtab === 'byClient' && (
              <div style={{ marginBottom: 10 }}>
                <select value={filterClient} onChange={e => setFilterClient(e.target.value)}>
                  <option value="">-- selecione locador --</option>
                  {clients.map(c => <option key={c.rowKey} value={c.rowKey}>{c.name}</option>)}
                </select>
              </div>
            )}

            {rentals.length === 0 ? <div className="muted">Nenhuma locação.</div> : (
              <div className="rental-cards">
                {rentals
                  .filter(r => activeSubtab === 'all' ? true : (filterClient ? r.clientRowKey === filterClient : true))
                  .map(r => {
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
                          <div style={{ marginTop:8 }}><strong>Locador:</strong> {r.clientRowKey}</div>
                          <div><strong>Período:</strong> {r.startDate} → {r.endDate}</div>
                          <div><strong>Data locação:</strong> {r.createdAt || r._ts || ''}</div>
                          <div><strong>Total:</strong> {r.total}</div>
                        </div>
                        <div className="rental-actions">
                          {r.status !== 'finalized' && (
                            <>
                              <button className="btn" onClick={() => {
                                // open edit modal
                                setEditingRental(r)
                                setEditVehicleId(r.vehicleId)
                                setEditStartDate(r.startDate)
                                setEditEndDate(r.endDate)
                                setEditTotal(String(r.total))
                              }}>Editar</button>
                              <button className="btn" onClick={async ()=>{ await handleDeleteRental(r.rowKey) }}>Excluir</button>
                              <button className="btn" onClick={async ()=>{ if(confirm('Finalizar locação?')){ await axios.post(`/api/rentals/${r.rowKey}/finalize`); load() } }}>Finalizar</button>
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
        )}
      </div>
    </div>
  )
}
