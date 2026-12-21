import { NavLink, Link, useNavigate } from 'react-router-dom';
import { getUser, logout } from '../services/api';

function Navbar() {
  const navigate = useNavigate();
  const user = getUser();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  // Admin punya menu sendiri, siswa punya menu belajar
  const menu =
    user && user.role === 'admin'
      ? [{ to: '/admin', label: 'Kelola Soal' }]
      : [
          { to: '/kelas', label: 'Kelas' },
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/riwayat', label: 'Riwayat' },
        ];

  return (
    <header className="navbar">
            {user && user.role === 'admin' ? (
        <span className="logo logo-static">
          Monsakun<span>.</span>
        </span>
      ) : (
        <Link to="/kelas" className="logo">
          Monsakun<span>.</span>
        </Link>
      )}

      <nav className="nav-menu">
        {user &&
          menu.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {m.label}
            </NavLink>
          ))}
      </nav>

      <div className="nav-right">
        {user && <span className="nav-user">Halo, {user.name}</span>}
        {user && (
          <button className="btn btn-outline btn-small" onClick={handleLogout}>
            Keluar
          </button>
        )}
      </div>
    </header>
  );
}

export default Navbar;