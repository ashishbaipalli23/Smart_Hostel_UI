import { Container, Row, Col, Button, Card, CardBody } from 'reactstrap';
import { useNavigate } from 'react-router-dom';
import { FaUserShield, FaBed, FaWallet, FaWrench, FaQrcode, FaBell, FaRocket } from 'react-icons/fa';

const Home = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <FaBed size={32} className="text-primary" />,
      title: "Room & Bed Allocation",
      desc: "Administrators can digitally define room capacity, track real-time occupancy, and seamlessly assign tenants physical beds."
    },
    {
      icon: <FaWallet size={32} className="text-success" />,
      title: "Rent & Payments",
      desc: "Track monthly rent history, reconcile transactions, view pending dues, and issue automated SMTP email payment reminders."
    },
    {
      icon: <FaWrench size={32} className="text-warning" />,
      title: "Maintenance Portal",
      desc: "Tenants log plumbing or electrical complaints. Admins assign staff, who track issues from OPEN to RESOLVED state."
    },
    {
      icon: <FaQrcode size={32} className="text-info" />,
      title: "Visitor Tracking",
      desc: "Keep meticulous logs of incoming visitors, recording entry/exit times and directly mapping guest passes to respective tenants."
    },
    {
      icon: <FaUserShield size={32} className="text-danger" />,
      title: "Robust Security",
      desc: "Backed by stateless JWT authentication, strong BCrypt password policies, and AES encrypted data vaults."
    },
    {
      icon: <FaBell size={32} className="text-secondary" />,
      title: "Smart Notifications",
      desc: "In-app and email-based alerting guarantees users never miss a rent deadline, maintenance update, or important announcement."
    }
  ];

  return (
    <div className="flex-grow-1">
      {/* Hero Section */}
      <section className="text-center py-5 py-md-5 d-flex align-items-center" style={{ minHeight: '80vh' }}>
        <Container>
          <Row className="justify-content-center">
            <Col md="10" lg="8">
              <div className="d-inline-block px-3 py-1 rounded-pill mb-4" style={{ backgroundColor: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                <span className="text-primary small fw-bold">v2.0 Next-Gen Property Management</span>
              </div>
              <h1 className="display-4 fw-bold mb-4" style={{ 
                background: 'linear-gradient(90deg, #6366f1, #10b981)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                lineHeight: '1.2'
              }}>
                The Smart Way to Manage Your Hostel & PG
              </h1>
              <p className="lead mb-5 text-muted px-md-4">
                Completely replace manual spreadsheets and paper registers. Our secure, lightning-fast platform fully automates tenant profiles, rent ledgers, room assignments, and maintenance requests.
              </p>
              <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center">
                <Button size="lg" color="primary" className="btn-primary-custom px-5 py-3 rounded-pill fw-bold shadow" onClick={() => navigate('/login')}>
                  Portal Login <FaRocket className="ms-2" />
                </Button>
                <Button size="lg" outline color="light" className="px-5 py-3 rounded-pill fw-bold" onClick={() => navigate('/about')}>
                  Learn More
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Features Grid */}
      <section className="py-5" style={{ backgroundColor: 'rgba(255,255,255,0.01)' }}>
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-3">Enterprise-Grade Features</h2>
            <p className="text-muted">Everything you need to run your properties smoothly.</p>
          </div>
          
          <Row className="g-4">
            {features.map((item, index) => (
              <Col md="6" lg="4" key={index}>
                <Card className="glass-card h-100 border-0 feature-card" style={{ transition: 'all 0.3s' }}>
                  <CardBody className="p-4 d-flex flex-column">
                    <div className="mb-4">
                      {item.icon}
                    </div>
                    <h5 className="fw-bold mb-3">{item.title}</h5>
                    <p className="text-muted small mb-0 flex-grow-1">
                      {item.desc}
                    </p>
                  </CardBody>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>
      
      {/* CTA Section */}
      <section className="py-5 text-center">
        <Container>
          <div className="glass-card p-5 mx-md-5 my-4" style={{ background: 'linear-gradient(to right, rgba(99,102,241,0.1), rgba(16,185,129,0.1))' }}>
            <h3 className="fw-bold mb-3">Ready to streamline your property?</h3>
            <p className="text-muted mb-4">Join thousands of managers who have already made the switch to digital.</p>
            <Button color="primary" className="btn-primary-custom px-5 py-2 rounded-pill fw-bold" onClick={() => navigate('/login')}>
              Get Started
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default Home;
