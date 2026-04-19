import { useEffect, useState } from 'react';
import { Container, Card, CardBody, CardTitle, Row, Col } from 'reactstrap';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('');

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
    } else {
      setUser(authService.getCurrentUser());
      setRole(sessionStorage.getItem('role') || 'Unknown');
    }
  }, [navigate]);

  if (!user) return null; // Avoid flicker

  return (
    <div className="flex-grow-1 py-5">
      <Container>
        <div className="d-flex justify-content-between align-items-center mb-5">
          <h2 className="mb-0">Dashboard</h2>
          <div>
            <span className="badge bg-primary px-3 py-2 rounded-pill shadow-sm">
              Current Role: {role.substring(5)}
            </span>
          </div>
        </div>

        <Row>
          <Col md="4" className="mb-4">
            <Card className="glass-card h-100 border-0">
              <CardBody>
                <CardTitle tag="h5" className="fw-bold mb-3 text-primary">Profile Info</CardTitle>
                <div className="text-muted small">
                  <p className="mb-2"><strong>ID:</strong> {user.sub || 'N/A'}</p>
                  <p className="mb-2"><strong>Role Token Info:</strong> {user.roles?.join(', ') || 'N/A'}</p>
                  <p className="mb-0"><strong>Status:</strong> {user.isEnabled ? 'Active' : 'Inactive'}</p>
                </div>
              </CardBody>
            </Card>
          </Col>
          <Col md="8" className="mb-4">
            <Card className="glass-card h-100 border-0">
              <CardBody className="d-flex align-items-center justify-content-center text-center">
                <div>
                  <h4 className="text-muted mb-3">Welcome to your secure workspace</h4>
                  <p className="small text-muted mb-0">Select an option from the menu to get started with your tasks.</p>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Dashboard;
