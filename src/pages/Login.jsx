import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, FormGroup, Label, Input, Button, Alert, Spinner } from 'reactstrap';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaBuilding } from 'react-icons/fa';
import authService from '../services/authService';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setServerError('');
  };

  const togglePassword = () => setShowPassword(!showPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.password) {
      setServerError('Please enter both username and password.');
      return;
    }

    setIsLoading(true);
    setServerError('');

    try {
      await authService.login(formData.username, formData.password);
      const role = authService.getUserRole();
      if (role === "ROLE_TENANT") {
        navigate('/payments');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setServerError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-grow-1 d-flex flex-column justify-content-center align-items-center py-5">
      <Container>
        <Row className="justify-content-center">
          <Col md="7" lg="5">
            <div className="glass-panel p-4 p-md-5">
              <div className="text-center mb-4">
                <div
                  className="mx-auto mb-3 p-3 rounded-circle d-inline-flex align-items-center justify-content-center"
                  style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.3) 0%, rgba(79,70,229,0.1) 100%)', color: '#818cf8' }}
                >
                  <FaBuilding size={36} />
                </div>
                <h3 className="fw-extrabold mb-1 text-white">Smart Hostel Login</h3>
                <p className="text-muted-custom small">Access Hostel & PG Operations Portal</p>
              </div>

              {serverError && (
                <Alert color="danger" className="border-0 bg-danger bg-opacity-25 text-danger small py-2 mb-4">
                  {serverError}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <FormGroup className="mb-3">
                  <Label className="text-muted-custom small fw-semibold">
                    <FaUser className="me-2 mb-1 text-indigo-400" /> Username or Email
                  </Label>
                  <Input
                    type="text"
                    name="username"
                    placeholder="Enter username or email"
                    className="form-input-dark"
                    value={formData.username}
                    onChange={handleChange}
                  />
                </FormGroup>

                <FormGroup className="mb-4 position-relative">
                  <Label className="text-muted-custom small fw-semibold">
                    <FaLock className="me-2 mb-1 text-indigo-400" /> Password
                  </Label>
                  <div className="position-relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      placeholder="Enter password"
                      className="form-input-dark pe-5"
                      value={formData.password}
                      onChange={handleChange}
                    />
                    <div
                      className="position-absolute d-flex align-items-center"
                      style={{ top: 0, bottom: 0, right: '15px', cursor: 'pointer', zIndex: 10 }}
                      onClick={togglePassword}
                    >
                      {showPassword ? <FaEyeSlash className="text-muted-custom" /> : <FaEye className="text-muted-custom" />}
                    </div>
                  </div>
                </FormGroup>

                <Button
                  type="submit"
                  className="btn-indigo w-100 py-3 fw-bold shadow-lg"
                  disabled={isLoading}
                >
                  {isLoading ? <><Spinner size="sm" className="me-2" /> Authenticating...</> : 'Sign In to Portal'}
                </Button>
              </Form>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Login;
