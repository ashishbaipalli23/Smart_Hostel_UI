import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar, NavbarBrand, Nav, NavItem, NavLink, Container, Button, NavbarToggler, Collapse } from 'reactstrap';
import authService from '../services/authService';
import { FaShieldAlt, FaSignOutAlt } from 'react-icons/fa';

const Navigation = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const isAuthenticated = authService.isAuthenticated();

  const toggle = () => setIsOpen(!isOpen);

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
    setIsOpen(false);
  };

  return (
    <Navbar color="dark" dark expand="md" className="py-3" style={{ background: 'rgba(15, 23, 42, 0.9) !important', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
      <Container>
        <NavbarBrand tag={Link} to="/" className="d-flex align-items-center gap-2 fw-bold" style={{ color: 'var(--primary-color)' }}>
          <FaShieldAlt size={24} />
          SmartHostel
        </NavbarBrand>
        <NavbarToggler onClick={toggle} className="border-0 shadow-none" style={{ filter: 'invert(1) grayscale(100%) brightness(200%)' }} />
        <Collapse isOpen={isOpen} navbar>
          <Nav className="ms-auto mt-3 mt-md-0" navbar>
          {isAuthenticated ? (
            <NavItem className="ms-md-3 mt-2 mt-md-0 d-flex justify-content-end">
              <Button outline color="danger" onClick={handleLogout} className="d-flex align-items-center gap-2">
                <FaSignOutAlt /> Logout
              </Button>
            </NavItem>
          ) : (
            <>
              <NavItem>
                <NavLink tag={Link} to="/" className="text-light">Home</NavLink>
              </NavItem>
              <NavItem>
                <NavLink tag={Link} to="/about" className="text-light">About</NavLink>
              </NavItem>
              <NavItem>
                <NavLink href="#contact" className="text-light">Contact</NavLink>
              </NavItem>
              <NavItem className="ms-md-3 mt-2 mt-md-0">
                <Button color="primary" tag={Link} to="/login" onClick={() => setIsOpen(false)} className="btn-primary-custom px-4 w-100">Login</Button>
              </NavItem>
            </>
          )}
          </Nav>
        </Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;
