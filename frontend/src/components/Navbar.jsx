import { FileCheck2, LogOut, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <FileCheck2 size={18} />
          </span>
          <span>ResumePulse</span>
        </Link>

        {user && (
          <div className="nav-right">
            <div className="user-pill">
              <User size={15} color="#98a4b7" />
              <span>{user.name}</span>
              {user.targetRole && <span className="role-chip">{user.targetRole}</span>}
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              <LogOut size={15} />
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
