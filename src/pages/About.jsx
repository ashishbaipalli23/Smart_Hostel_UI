import { Container, Row, Col, Card, CardBody, Badge } from 'reactstrap';
import { FaServer, FaShieldAlt, FaDatabase, FaBolt } from 'react-icons/fa';

const About = () => {
  return (
    <div className="flex-grow-1 py-5">
      <Container>
        <div className="text-center mb-5">
          <h2 className="display-5 fw-bold mb-3" style={{ color: 'var(--primary-color)' }}>About Smart Hostel System</h2>
          <p className="lead text-muted mx-auto" style={{ maxWidth: '800px' }}>
            A comprehensive digital platform designed to replace traditional manual tracking with modern, secure, and automated hostel and PG management.
          </p>
        </div>

        <Row className="mb-5">
          <Col lg="6" className="mb-4">
            <Card className="glass-card h-100 border-0">
              <CardBody className="p-4">
                <h4 className="fw-bold mb-3">Our Mission</h4>
                <p className="text-muted text-light opacity-75">
                  To provide a seamless, paperless experience for administrators, staff, and tenants. By digitalizing room allocation, rent tracking, maintenance complaints, and visitor logs, we bring efficiency and transparency to hostel management.
                </p>
                <div className="mt-4">
                  <h5 className="fw-bold fs-6 text-primary mb-3">Key User Roles:</h5>
                  <ul className="text-muted list-unstyled mb-0">
                    <li className="mb-2"><strong>Admin:</strong> Complete system control, managing rooms, beds, tenants, and reviewing analytics.</li>
                    <li className="mb-2"><strong>Staff:</strong> Operational agents handling maintenance requests and resolving complaints.</li>
                    <li><strong>Tenant:</strong> Hostel residents who can track rent, manage profiles, and raise maintenance tickets.</li>
                  </ul>
                </div>
              </CardBody>
            </Card>
          </Col>
          <Col lg="6" className="mb-4">
            <Card className="glass-card h-100 border-0">
              <CardBody className="p-4">
                <h4 className="fw-bold mb-4">Technology Stack</h4>
                
                <div className="d-flex align-items-center mb-4">
                  <div className="bg-primary bg-opacity-25 p-3 rounded-circle me-3">
                    <FaServer size={24} className="text-primary" />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">Backend Infrastructure</h6>
                    <p className="small text-muted mb-0">Built on highly scalable <strong>Spring Boot</strong> architecture, utilizing layered monolith patterns (Controllers, Services, Repositories).</p>
                  </div>
                </div>

                <div className="d-flex align-items-center mb-4">
                  <div className="bg-success bg-opacity-25 p-3 rounded-circle me-3">
                    <FaShieldAlt size={24} className="text-success" />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">Advanced Security</h6>
                    <p className="small text-muted mb-0">Stateless <strong>JWT Authentication</strong>, BCrypt hashing, and strict <code>javax.crypto</code> AES/GCM encryption for all sensitive user data.</p>
                  </div>
                </div>

                <div className="d-flex align-items-center mb-4">
                  <div className="bg-info bg-opacity-25 p-3 rounded-circle me-3">
                    <FaDatabase size={24} className="text-info" />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">Data Layer</h6>
                    <p className="small text-muted mb-0">Powered by robust relational databases like <strong>PostgreSQL/MySQL</strong> to maintain data integrity and strict schema designs.</p>
                  </div>
                </div>
                
                <div className="d-flex align-items-center">
                  <div className="bg-warning bg-opacity-25 p-3 rounded-circle me-3">
                    <FaBolt size={24} className="text-warning" />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">Caching & Performance</h6>
                    <p className="small text-muted mb-0">Integrated with <strong>Redis / Spring Cache</strong> to ensure sub-second API response times across analytics and high-read endpoints.</p>
                  </div>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default About;
