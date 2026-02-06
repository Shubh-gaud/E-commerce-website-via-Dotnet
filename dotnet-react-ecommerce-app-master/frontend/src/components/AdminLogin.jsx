import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, User, Eye, EyeOff, Shield, AlertCircle, CheckCircle } from 'lucide-react';
import { authApi } from '../api/authApi';
import { AdminValidator, sanitizeAdminLoginData } from '../utils/adminValidation';

const AdminLogin = ({ onLoginSuccess }) => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [passwordStrength, setPasswordStrength] = useState({ level: 0, text: 'No password', color: 'text-gray-400' });

  // Real-time validation
  useEffect(() => {
    if (touched.username || touched.password) {
      const validation = AdminValidator.validateCredentials(credentials.username, credentials.password);
      const errors = {};
      
      if (touched.username) {
        const usernameValidation = AdminValidator.validateUsername(credentials.username);
        if (!usernameValidation.isValid) {
          errors.username = usernameValidation.errors[0];
        }
      }
      
      if (touched.password) {
        const passwordValidation = AdminValidator.validatePassword(credentials.password);
        if (!passwordValidation.isValid) {
          errors.password = passwordValidation.errors[0];
        }
      }
      
      setValidationErrors(errors);
    }
    
    // Update password strength
    setPasswordStrength(AdminValidator.getPasswordStrength(credentials.password));
  }, [credentials, touched]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Sanitize input in real-time
    let sanitizedValue = value;
    if (name === 'username') {
      sanitizedValue = AdminValidator.sanitizeUsername(value);
    } else if (name === 'password') {
      sanitizedValue = AdminValidator.sanitizePassword(value);
    }
    
    setCredentials({
      ...credentials,
      [name]: sanitizedValue
    });
    
    // Clear general error when user starts typing
    if (error) setError('');
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched({ ...touched, [name]: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setValidationErrors({});

    try {
      // Mark all fields as touched for validation
      setTouched({ username: true, password: true });

      // Sanitize credentials before sending
      const sanitizedCredentials = sanitizeAdminLoginData(credentials);
      
      // Validate credentials
      const validation = AdminValidator.validateCredentials(sanitizedCredentials.username, sanitizedCredentials.password);
      
      if (!validation.isValid) {
        const errors = {};
        const usernameValidation = AdminValidator.validateUsername(sanitizedCredentials.username);
        const passwordValidation = AdminValidator.validatePassword(sanitizedCredentials.password);
        
        if (!usernameValidation.isValid) {
          errors.username = usernameValidation.errors[0];
        }
        if (!passwordValidation.isValid) {
          errors.password = passwordValidation.errors[0];
        }
        
        setValidationErrors(errors);
        setError('Please correct the validation errors below');
        return;
      }

      // Attempt login with sanitized credentials
      const result = await authApi.adminLogin(sanitizedCredentials);
      if (result.success) {
        onLoginSuccess();
      } else {
        setError(result.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      if (error.response?.data?.errors) {
        // Handle validation errors from backend
        const backendErrors = error.response.data.errors;
        if (backendErrors.general) {
          setError(backendErrors.general.join(', '));
        } else {
          setValidationErrors(backendErrors);
          setError('Please correct the errors below');
        }
      } else {
        setError(error.response?.data?.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    const validation = AdminValidator.validateCredentials(credentials.username, credentials.password);
    return validation.isValid && credentials.username && credentials.password;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Secure Admin Access</h1>
            <p className="text-gray-300">Please sign in with your secure credentials</p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-500/20 border border-red-400/30 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-300 flex-shrink-0" />
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Username *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  name="username"
                  value={credentials.username}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-1 transition-colors ${
                    validationErrors.username 
                      ? 'border-red-400/50 focus:border-red-400 focus:ring-red-400' 
                      : touched.username && !validationErrors.username && credentials.username
                        ? 'border-green-400/50 focus:border-green-400 focus:ring-green-400'
                        : 'border-white/10 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                  placeholder="Enter secure username"
                  required
                />
                {touched.username && !validationErrors.username && credentials.username && (
                  <CheckCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-400 w-5 h-5" />
                )}
              </div>
              {validationErrors.username && (
                <p className="text-red-300 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {validationErrors.username}
                </p>
              )}
              <p className="text-gray-400 text-xs mt-1">
                3-50 characters, alphanumeric with hyphens/periods allowed
              </p>
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={credentials.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full pl-10 pr-12 py-3 bg-white/5 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-1 transition-colors ${
                    validationErrors.password 
                      ? 'border-red-400/50 focus:border-red-400 focus:ring-red-400' 
                      : touched.password && !validationErrors.password && credentials.password
                        ? 'border-green-400/50 focus:border-green-400 focus:ring-green-400'
                        : 'border-white/10 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                  placeholder="Enter secure password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              
              {/* Password Strength Indicator */}
              {credentials.password && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-400">Password Strength:</span>
                    <span className={`text-xs font-medium ${passwordStrength.color}`}>
                      {passwordStrength.text}
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-1">
                    <div 
                      className={`h-1 rounded-full transition-all duration-300 ${
                        passwordStrength.level === 1 ? 'bg-red-500 w-1/4' :
                        passwordStrength.level === 2 ? 'bg-yellow-500 w-2/4' :
                        passwordStrength.level === 3 ? 'bg-green-500 w-3/4' :
                        passwordStrength.level === 4 ? 'bg-green-600 w-full' :
                        'bg-gray-600 w-0'
                      }`}
                    />
                  </div>
                </div>
              )}
              
              {validationErrors.password && (
                <p className="text-red-300 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {validationErrors.password}
                </p>
              )}
              <p className="text-gray-400 text-xs mt-1">
                8+ chars, uppercase, lowercase, numbers, special characters
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || !isFormValid()}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Verifying...
                </>
              ) : (
                <>
                  <Shield className="w-5 h-5" />
                  Secure Sign In
                </>
              )}
            </button>
          </form>



          <div className="mt-6 text-center">
            <p className="text-gray-400 text-sm">
              🔒 Enhanced security with input validation & sanitization
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => window.location.href = '/'}
            className="text-gray-300 hover:text-white text-sm underline transition-colors"
          >
            ← Back to Store
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin; 