import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, FormGroup, Label, Input, Button, Alert, Spinner } from 'reactstrap';
import { FaUser, FaLock, FaUserShield, FaEye, FaEyeSlash } from 'react-icons/fa';
import authService from '../services/authService';
import { validateLoginForm } from '../utils/validation';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for field on type
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    setServerError('');
  };

  const togglePassword = () => setShowPassword(!showPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Client Validation
    const validationErrors = validateLoginForm(formData.email, formData.password);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setServerError('');
    
    try {
      await authService.login(formData.email, formData.password);
      // Navigation on Success
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message || 'An error occurred during login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-grow-1 d-flex flex-column justify-content-center align-items-center py-5">
      <Container>
        <Row className="justify-content-center">
          <Col md="6" lg="5">
            <div className="glass-card p-5">
              <div className="text-center mb-4">
                <FaUserShield size={48} className="text-primary mb-3" />
                <h3 className="fw-bold mb-1">Welcome Back</h3>
                <p className="text-muted small">Please login to your account</p>
              </div>

              {serverError && <Alert color="danger" className="border-0 bg-danger bg-opacity-25 text-danger">{serverError}</Alert>}

              <Form onSubmit={handleSubmit} noValidate>
                <div className="form-floating mb-4">
                  <Input
                    type="email"
                    name="email"
                    id="email"
                    placeholder="name@example.com"
                    className={`bg-dark text-white border-secondary shadow-sm ${errors.email ? 'is-invalid' : ''}`}
                    value={formData.email}
                    onChange={handleChange}
                    style={{ borderRadius: '0.75rem' }}
                  />
                  <Label for="email" className="text-white-50"><FaUser className="me-2 mb-1" />Username / Email</Label>
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>

                <div className="form-floating mb-4 position-relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    id="password"
                    placeholder="Password"
                    className={`bg-dark text-white border-secondary shadow-sm ${errors.password ? 'is-invalid' : ''}`}
                    value={formData.password}
                    onChange={handleChange}
                    style={{ borderRadius: '0.75rem', paddingRight: '3rem' }}
                  />
                  <Label for="password" className="text-white-50"><FaLock className="me-2 mb-1" />Password</Label>
                  <div className="position-absolute d-flex align-items-center" style={{ top: 0, bottom: 0, right: '15px', cursor: 'pointer', zIndex: 10 }}>
                    <span onClick={togglePassword} className="text-white-50 p-2">
                       {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </span>
                  </div>
                  {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                </div>

                <div className="d-flex justify-content-between align-items-center mb-4">
                  <FormGroup check className="mb-0">
                    <Input type="checkbox" id="remember" className="form-check-input" />
                    <Label check for="remember" className="small text-muted mb-0">
                      Remember me
                    </Label>
                  </FormGroup>
                  <a href="#forgot" className="small text-primary">Forgot Password?</a>
                </div>

                <Button 
                  type="submit" 
                  color="primary" 
                  className="btn-primary-custom w-100 py-3 fw-bold shadow-lg" 
                  style={{ borderRadius: '0.75rem', fontSize: '1.1rem' }}
                  disabled={isLoading}
                >
                  {isLoading ? <><Spinner size="sm" className="me-2" /> Logging in...</> : 'Login'}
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
