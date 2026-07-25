import { Container, Row, Col, Button } from 'reactstrap';
import { useNavigate } from 'react-router-dom';
import { FaUserShield, FaBed, FaWallet, FaWrench, FaQrcode, FaBell, FaRocket, FaShieldAlt } from 'react-icons/fa';

const Home = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <FaBed size={28} style={{ color: "#818cf8" }} />,
      title: "Room & Bed Allocation",
      desc: "Administrators can digitally define room capacity, track real-time bed occupancy, and seamlessly assign tenants physical beds."
    },
    {
      icon: <FaWallet size={28} style={{ color: "#34d399" }} />,
      title: "Rent & Payments",
      desc: "Track monthly rent history, reconcile transactions, view pending dues, and issue automated SMTP email payment reminders."
    },
    {
      icon: <FaWrench size={28} style={{ color: "#fbbf24" }} />,
      title: "Maintenance Portal",
      desc: "Tenants log plumbing or electrical complaints. Admins assign staff, who track issues from OPEN to RESOLVED state."
    },
    {
      icon: <FaQrcode size={28} style={{ color: "#60a5fa" }} />,
      title: "Visitor Tracking",
      desc: "Keep meticulous logs of incoming visitors, recording entry/exit times and directly mapping guest passes to respective tenants."
    },
    {
      icon: <FaUserShield size={28} style={{ color: "#f87171" }} />,
      title: "Robust Security",
      desc: "Backed by stateless JWT authentication, strong BCrypt password policies, and AES encrypted data vaults."
    },
    {
      icon: <FaBell size={28} style={{ color: "#c084fc" }} />,
      title: "Smart Notifications",
      desc: "In-app and email-based alerting guarantees users never miss a rent deadline, maintenance update, or important announcement."
    }
  ];

  return (
    <div className="flex-grow-1">
      {/* Hero Section */}
      <section className="text-center py-5 py-md-5 d-flex align-items-center" style={{ minHeight: '75vh' }}>
        <Container>
          <Row className="justify-content-center">
            <Col md="10" lg="8">
              <div className="d-inline-block px-3 py-1.5 rounded-pill mb-4" style={{ backgroundColor: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)' }}>
                <span className="text-indigo-400 small fw-bold" style={{ color: '#818cf8' }}>v2.0 Next-Gen Property Management</span>
              </div>
              <h1 className="display-4 fw-extrabold mb-4 text-white" style={{ 
                background: 'linear-gradient(90deg, #ffffff 0%, #cbd5e1 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                lineHeight: '1.2'
              }}>
                The Smart Way to Manage Your Hostel & PG
              </h1>
              <p className="lead mb-5 px-md-4 text-muted-custom">
                Completely replace manual spreadsheets and paper registers. Our secure, lightning-fast platform fully automates tenant profiles, rent ledgers, room assignments, and maintenance requests.
              </p>
              <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center">
                <Button size="lg" className="btn-indigo px-5 py-3 rounded-pill fw-bold shadow-lg" onClick={() => navigate('/login')}>
                  Portal Login <FaRocket className="ms-2" />
                </Button>
                <Button size="lg" className="btn-outline-glass px-5 py-3 rounded-pill fw-bold" onClick={() => navigate('/about')}>
                  Learn System Architecture
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Features Grid */}
      <section className="py-5">
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-extrabold mb-2 text-white">Enterprise-Grade Features</h2>
            <p className="text-muted-custom">Everything you need to run your hostel properties smoothly.</p>
          </div>

          <Row className="g-4">
            {features.map((item, index) => (
              <Col md="6" lg="4" key={index}>
                <div className="glass-panel glass-panel-hover p-4 h-100 d-flex flex-column">
                  <div className="mb-3 p-3 rounded-3 d-inline-flex align-items-center justify-content-center" style={{ background: 'rgba(255,255,255,0.05)', width: 'fit-content' }}>
                    {item.icon}
                  </div>
                  <h5 className="fw-bold mb-2.5 text-white">{item.title}</h5>
                  <p className="text-muted-custom small mb-0 flex-grow-1" style={{ lineHeight: '1.6' }}>
                    {item.desc}
                  </p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="py-5 text-center">
        <Container>
          <div className="glass-panel p-5 mx-md-5 my-4" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(16,185,129,0.1) 100%)', border: '1px solid rgba(99,102,241,0.3)' }}>
            <h3 className="fw-extrabold mb-2 text-white">Ready to streamline your hostel property?</h3>
            <p className="text-muted-custom mb-4">Join hostel owners and administrators who have digitalized operations.</p>
            <Button className="btn-indigo px-5 py-3 rounded-pill fw-bold" onClick={() => navigate('/login')}>
              Get Started Now
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default Home;
