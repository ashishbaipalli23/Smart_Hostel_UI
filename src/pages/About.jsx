import { Container, Row, Col } from 'reactstrap';
import { FaServer, FaShieldAlt, FaDatabase, FaBolt } from 'react-icons/fa';

const About = () => {
  return (
    <div className="flex-grow-1 py-5">
      <Container>
        <div className="text-center mb-5">
          <h2 className="display-5 fw-extrabold mb-3 text-white">About Smart Hostel System</h2>
          <p className="lead text-muted-custom mx-auto" style={{ maxWidth: '800px' }}>
            A comprehensive digital platform designed to replace traditional manual tracking with modern, secure, and automated hostel and PG management.
          </p>
        </div>

        <Row className="g-4 mb-5">
          {/* Mission Panel */}
          <Col lg="6">
            <div className="glass-panel p-4 p-md-5 h-100">
              <h4 className="fw-extrabold mb-3 text-white">Our Mission</h4>
              <p className="text-muted-custom mb-4" style={{ lineHeight: '1.7' }}>
                To provide a seamless, paperless experience for administrators, staff, and tenants. By digitalizing room allocation, rent tracking, maintenance complaints, and visitor logs, we bring efficiency and transparency to hostel management.
              </p>

              <div className="pt-3 border-top border-secondary">
                <h5 className="fw-bold fs-6 text-indigo-400 mb-3" style={{ color: '#818cf8' }}>Key User Roles:</h5>
                <ul className="text-muted-custom list-unstyled mb-0 d-flex flex-column gap-2.5">
                  <li className="d-flex align-items-start gap-2">
                    <span className="fw-bold text-white text-nowrap">Admin:</span>
                    <span>Complete system control, managing rooms, beds, tenants, and reviewing operational analytics.</span>
                  </li>
                  <li className="d-flex align-items-start gap-2">
                    <span className="fw-bold text-white text-nowrap">Staff:</span>
                    <span>Operational agents handling maintenance requests and updating complaint resolution statuses.</span>
                  </li>
                  <li className="d-flex align-items-start gap-2">
                    <span className="fw-bold text-white text-nowrap">Tenant:</span>
                    <span>Hostel residents who can track monthly rent, manage profiles, and raise maintenance tickets.</span>
                  </li>
                </ul>
              </div>
            </div>
          </Col>

          {/* Technology Stack Panel */}
          <Col lg="6">
            <div className="glass-panel p-4 p-md-5 h-100">
              <h4 className="fw-extrabold mb-4 text-white">Technology Stack</h4>

              <div className="d-flex align-items-start mb-4 gap-3">
                <div className="p-3 rounded-3 flex-shrink-0" style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8' }}>
                  <FaServer size={22} />
                </div>
                <div>
                  <h6 className="fw-bold mb-1 text-white">Backend Infrastructure</h6>
                  <p className="small text-muted-custom mb-0" style={{ lineHeight: '1.6' }}>
                    Built on highly scalable <strong className="text-white">Spring Boot</strong> architecture, utilizing layered monolith patterns (Controllers, Services, Repositories).
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-start mb-4 gap-3">
                <div className="p-3 rounded-3 flex-shrink-0" style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>
                  <FaShieldAlt size={22} />
                </div>
                <div>
                  <h6 className="fw-bold mb-1 text-white">Advanced Security</h6>
                  <p className="small text-muted-custom mb-0" style={{ lineHeight: '1.6' }}>
                    Stateless <strong className="text-white">JWT Authentication</strong>, BCrypt password hashing, and strict <code className="text-rose-400" style={{ color: '#f87171' }}>javax.crypto</code> AES/GCM encryption for all sensitive user data.
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-start mb-4 gap-3">
                <div className="p-3 rounded-3 flex-shrink-0" style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa' }}>
                  <FaDatabase size={22} />
                </div>
                <div>
                  <h6 className="fw-bold mb-1 text-white">Data Layer</h6>
                  <p className="small text-muted-custom mb-0" style={{ lineHeight: '1.6' }}>
                    Powered by robust relational databases like <strong className="text-white">PostgreSQL/MySQL</strong> to maintain data integrity and strict schema designs.
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3">
                <div className="p-3 rounded-3 flex-shrink-0" style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24' }}>
                  <FaBolt size={22} />
                </div>
                <div>
                  <h6 className="fw-bold mb-1 text-white">Caching & Performance</h6>
                  <p className="small text-muted-custom mb-0" style={{ lineHeight: '1.6' }}>
                    Integrated with <strong className="text-white">Redis / Spring Cache</strong> to ensure sub-second API response times across analytics and high-read endpoints.
                  </p>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default About;
