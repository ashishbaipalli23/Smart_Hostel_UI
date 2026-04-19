import { Container, Row, Col } from 'reactstrap';
import { FaHeart } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="mt-auto py-5" style={{ background: 'rgba(15, 23, 42, 0.95)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
      <Container>
        <Row className="gy-4">
          <Col md="6" className="text-center text-md-start">
            <h5 className="fw-bold mb-3 d-flex align-items-center justify-content-center justify-content-md-start" style={{ color: 'var(--primary-color)' }}>
              SmartHostel
            </h5>
            <p className="small text-light text-opacity-75 mb-0 pe-md-4">
              Next-generation property management. Secure, reliable, and completely digital for modern landlords.
            </p>
          </Col>
          <Col md="6" className="text-center text-md-end">
            <h6 className="fw-bold mb-3 text-white">Contact</h6>
            <ul className="list-unstyled small mb-0 d-flex flex-column gap-2 text-light text-opacity-75">
              <li>support@smarthostel.com</li>
              <li>1-800-HOSTEL-PRO</li>
            </ul>
          </Col>
        </Row>
        <div className="border-top border-secondary border-opacity-25 mt-4 pt-4 d-flex flex-column flex-md-row justify-content-between align-items-center">
          <p className="mb-0 text-light text-opacity-50 small text-center">
            &copy; {new Date().getFullYear()} Smart Hostel Systems. All Rights Reserved.
          </p>
          <p className="mb-0 text-light text-opacity-50 small mt-2 mt-md-0 d-flex align-items-center gap-1">
            Made with <FaHeart className="text-danger" size={12} /> for secure property management
          </p>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
