// Presentational only: receives data + onCancel, never calls the API itself.
const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea7a0c',
  'out-for-delivery': '#7c3aed',
  delivered: '#15803d',
  cancelled: '#6b7280',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHub, // optional extra
}) {
  return (
    <article className={`label-card ${serviceType === 'express' ? 'is-express' : ''}`}>
      <div className="label-stub">
        <span className="stub-num">{weightKg}</span>
        <span className="stub-unit">kg</span>
        {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      </div>
      <div className="label-body">
        <div className="label-top">
          <span className="tracking">{trackingId}</span>
          <span className="pill" style={{ background: STATUS_COLORS[status] || STATUS_COLORS.cancelled }}>
            {status}
          </span>
        </div>
        <h3 className="dest">{destinationCity}</h3>
        {originHub && <p className="from">From {originHub.name}, {originHub.city}</p>}
        <div className="label-bottom">
          <span className="price">₹{charge}</span>
          {status === 'booked' && onCancel && (
            <button className="btn btn-ghost btn-sm" onClick={() => onCancel(trackingId)}>Cancel</button>
          )}
        </div>
        <div className="barcode" aria-hidden="true" />
      </div>
    </article>
  );
}
