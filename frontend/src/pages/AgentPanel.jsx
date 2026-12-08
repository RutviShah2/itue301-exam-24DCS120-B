import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api('/parcels', { token }).then((r) => setParcels(r.data)).catch((e) => setMsg(e.message));
    api('/hubs').then((r) => setHubs(r.data)).catch(() => {});
  }, [token]);

  const advance = async (p) => {
    setMsg('');
    try {
      const res = await api(`/parcels/${p._id}/status`, { method: 'PATCH', token });
      setParcels((prev) => prev.map((x) => (x._id === p._id ? res.data : x)));
    } catch (e) { setMsg(e.message); }
  };

  const toggleHub = async (h) => {
    setMsg('');
    try {
      const res = await api(`/hubs/${h._id}`, { method: 'PATCH', token });
      setHubs((prev) => prev.map((x) => (x._id === h._id ? res.data : x)));
    } catch (e) { setMsg(e.message); }
  };

  return (
    <section>
      <h2>Agent panel</h2>
      <p className="muted">Update parcel status (forward only) and switch hubs on or off.</p>
      {msg && <p className="error" role="alert">{msg}</p>}

      <h3 className="sub">Hubs</h3>
      <div className="hub-row">
        {hubs.map((h) => (
          <button key={h._id} className={`hub-chip ${h.isOperational ? 'on' : 'off'}`} onClick={() => toggleHub(h)}>
            {h.city}: {h.isOperational ? 'operating' : 'closed'}
          </button>
        ))}
      </div>

      <h3 className="sub">Parcels</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Tracking ID</th><th>To</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {parcels.length === 0 && <tr><td colSpan="4">No parcels to show.</td></tr>}
            {parcels.map((p) => {
              const i = FLOW.indexOf(p.status);
              const next = i >= 0 ? FLOW[i + 1] : null;
              return (
                <tr key={p._id}>
                  <td className="tracking">{p.trackingId}</td>
                  <td>{p.destinationCity}</td>
                  <td>{p.status}</td>
                  <td>{next ? <button className="btn btn-primary btn-sm" onClick={() => advance(p)}>Move to {next}</button> : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
