import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import ParcelCard from '../components/ParcelCard.jsx';

const FILTERS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const res = await api('/parcels/my', { token });
        if (!ignore) setParcels(res.data);
      } catch (err) {
        if (ignore) return;
        if (err.status === 401) {
          logout();
          navigate('/');
        } else {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  // PATCH cancel, then update just that parcel from the response (no re-fetch)
  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    setActionError('');
    try {
      const res = await api(`/parcels/${target._id}/cancel`, { method: 'PATCH', token });
      setParcels((prev) => prev.map((p) => (p._id === res.data._id ? res.data : p)));
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); return; }
      setActionError(err.message);
    }
  };

  // Client-side filter: derived at render time, full array stays in state
  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  return (
    <section>
      <div className="page-head">
        <h2>My parcels</h2>
        <label className="filter">Status
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {FILTERS.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </label>
      </div>

      {loading && <p className="state-msg" role="status"><span className="spinner" /> Loading your parcels…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {actionError && <p className="error" role="alert">{actionError}</p>}

      {!loading && !error && visible.length === 0 && (
        <p className="state-msg">{parcels.length === 0 ? 'No parcels yet. Book your first one from “Book a parcel”.' : `No parcels with status “${filter}”.`}</p>
      )}

      <div className="card-grid">
        {visible.map((p) => (
          <ParcelCard
            key={p._id}
            trackingId={p.trackingId}
            destinationCity={p.destinationCity}
            weightKg={p.weightKg}
            serviceType={p.serviceType}
            status={p.status}
            charge={p.charge}
            originHub={p.originHubId}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </section>
  );
}
