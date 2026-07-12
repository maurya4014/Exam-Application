import { Navbar, Nav, Container, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function AppNavbar() {
  const { role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Navbar bg="white" className="border-bottom shadow-sm px-3" sticky="top">
      <Container fluid>
        <Navbar.Brand className="fw-bold" style={{ color: '#1e90ff' }}>
          Exam System
        </Navbar.Brand>
        <Nav className="ms-auto align-items-center gap-3">
          <Badge bg="light" text="dark" className="border">
            {role}
          </Badge>
          <Nav.Link onClick={handleLogout} className="text-danger fw-semibold">
            Logout
          </Nav.Link>
        </Nav>
      </Container>
    </Navbar>
  );
}

export default AppNavbar;