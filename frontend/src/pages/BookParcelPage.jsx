import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { estimateCharge } from '../utils/charge.js';

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [hubsError, setHubsError] = useState('');
  // controlled inputs
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weight, setWeight] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  // submit state
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(null);

  useEffect(() => {
    api('/hubs')
      .then((res) => setHubs(res.data))
      .catch(() => setHubsError('Could not load hubs. Please refresh.'));
  }, []);

  // Derived during render - NOT stored in state
  const w = parseFloat(weight);
  const estimate = Number.isFinite(w) && w > 0 ? estimateCharge(w, serviceType) : null;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBooked(null);
    setBusy(true);
    try {
      const res = await api('/parcels', {
        method: 'POST',
        token,
        body: { originHubId, destinationCity, weightKg: w, serviceType },
      });
      setBooked(res.data);
      setDestinationCity('');
      setWeight('');
    } catch (err) {
      setError(err.errors ? err.errors.join('. ') : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="two-col">
      <section className="panel">
        <h2>Book a parcel</h2>
        <form onSubmit={submit} className="form">
          <label>Origin hub
            <select required value={originHubId} onChange={(e) => setOriginHubId(e.target.value)}>
              <option value="">Choose a hub…</option>
              {hubs.map((h) => (
                <option key={h._id} value={h._id} disabled={!h.isOperational}>
                  {h.name} · {h.city}{h.isOperational ? '' : ' (not operating)'}
                </option>
              ))}
            </select>
          </label>
          {hubsError && <p className="error">{hubsError}</p>}
          <label>Destination city
            <input required value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} placeholder="e.g. Mumbai" />
          </label>
          <label>Weight (kg, 0.1 to 30)
            <input type="number" required min="0.1" max="30" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </label>
          <fieldset className="seg">
            <legend>Service</legend>
            {['standard', 'express'].map((s) => (
              <label key={s} className={serviceType === s ? 'on' : ''}>
                <input type="radio" name="service" value={s} checked={serviceType === s} onChange={() => setServiceType(s)} />
                {s === 'standard' ? 'Standard' : 'Express (×1.5)'}
              </label>
            ))}
          </fieldset>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={busy || !originHubId}>{busy ? 'Booking…' : 'Book parcel'}</button>
        </form>
      </section>

      <aside className="quote">
        <p className="quote-label">Estimated charge</p>
        <p className="quote-amount" aria-live="polite">Estimated charge: ₹{estimate ?? '___'}</p>
        <p className="quote-note">₹50 + ₹20 per kg, ×1.5 for express. The final charge is calculated by the server.</p>

        {booked && (
          <div className="success" role="status">
            <p>Parcel booked. Your tracking ID:</p>
            <p className="tracking big">{booked.trackingId}</p>
            <p>Charge ₹{booked.charge}. <Link to="/my-parcels">View my parcels</Link></p>
          </div>
        )}
      </aside>
    </div>
  );
}
