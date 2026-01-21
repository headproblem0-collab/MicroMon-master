import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, Plus, Trash2, Server } from 'lucide-react';
import './App.css';

const API_URL = 'http://localhost:3000/api/hosts';

function App() {
  const [hosts, setHosts] = useState([]);
  const [newHost, setNewHost] = useState({ name: '', ip: '', status: 'online' });

  // Загрузка данных
  const fetchHosts = async () => {
    try {
      const res = await axios.get(API_URL);
      setHosts(res.data);
    } catch (err) {
      console.error("Ошибка загрузки:", err);
    }
  };

  useEffect(() => {
    fetchHosts();
  }, []);

  // Добавление хоста
  const addHost = async (e) => {
    e.preventDefault();
    if (!newHost.name || !newHost.ip) return;
    await axios.post(API_URL, newHost);
    setNewHost({ name: '', ip: '', status: 'online' });
    fetchHosts();
  };

  // Удаление хоста
  const deleteHost = async (id) => {
    await axios.delete(`${API_URL}/${id}`);
    fetchHosts();
  };

  return (
    <div className="container">
      <header style={{ marginBottom: '40px' }}>
        <h1> <Activity size={32} /> MicroMon <span style={{fontSize: '0.5em', verticalAlign: 'middle'}}>v1.0</span></h1>
        <p>Система мониторинга в стиле Soft Neo-Brutalism</p>
      </header>

      {/* Форма добавления */}
      <section className="neo-card">
        <h3><Plus size={18} /> Добавить новый сервер</h3>
        <form onSubmit={addHost} className="host-form">
          <input 
            placeholder="Имя сервера (напр. Web-01)" 
            value={newHost.name}
            onChange={e => setNewHost({...newHost, name: e.target.value})}
          />
          <input 
            placeholder="IP адрес" 
            value={newHost.ip}
            onChange={e => setNewHost({...newHost, ip: e.target.value})}
          />
          <button type="submit" className="btn">ДОБАВИТЬ</button>
        </form>
      </section>

      {/* Список хостов */}
      <section>
        <h2><Server size={24} /> Список хостов</h2>
        <div className="host-list">
          {hosts.length === 0 && <p>Хостов пока нет...</p>}
          {hosts.map(host => (
            <div key={host.id} className="host-item">
              <div>
                <strong style={{ fontSize: '1.1rem' }}>{host.name}</strong>
                <div style={{ color: '#666', fontSize: '0.9rem' }}>{host.ip}</div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span className={`status-badge ${host.status === 'online' ? 'status-online' : 'status-offline'}`}>
                  {host.status.toUpperCase()}
                </span>
                <button 
                  onClick={() => deleteHost(host.id)} 
                  className="btn btn-delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default App;