import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand" aria-label="SwiftParcel home">
          <span className="brand-box" aria-hidden="true">SP</span>
          SwiftParcel
        </Link>
        <nav className="nav-links">
          {token ? (
            <>
              <NavLink to="/book">Book a parcel</NavLink>
              <NavLink to="/my-parcels">My parcels</NavLink>
              {role === 'agent' && <NavLink to="/agent">Agent panel</NavLink>}
              <span className="nav-user">{customer?.name}</span>
              <button className="btn btn-tape btn-sm" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <NavLink to="/" end>Log in</NavLink>
          )}
        </nav>
      </div>
      <div className="tape" aria-hidden="true" />
    </header>
  );
}
