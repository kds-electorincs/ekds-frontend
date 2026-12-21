import React, { useState } from 'react';
import { Box, Paper, Typography, TextField, Button, Link, InputAdornment, IconButton, Alert, MenuItem, Divider } from '@mui/material';
import GoogleLoginButton from '../components/auth/GoogleLoginButton';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { Visibility, VisibilityOff, Login as LoginIcon } from '@mui/icons-material';
import notification from '../utils/notification';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../constants/roles';
import BrandLogo from '../components/common/BrandLogo';
import { track } from '../lib/analytics';

const schema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string().required('Password is required'),
  role: yup.string(),
}).required();

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      role: ROLES.SUPER_ADMIN
    }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const user = await login({
        email: data.email,
        password: data.password
      });
      track('login', { method: 'password' });

      // Redirect based on role (AuthContext now normalizes this to a single string like 'SUPER_ADMIN')
      const isAdminRole = Object.values(ROLES).includes(user.role) || 
                          (user.role && (user.role.includes('ADMIN') || user.role.includes('MANAGER') || user.role.includes('STAFF')));

      if (isAdminRole) {
        navigate('/admin/dashboard');
      } else {
        const from = location.state?.from || new URLSearchParams(location.search).get('redirect') || '/user/dashboard';
        navigate(from, { replace: true });
      }
    } catch (error) {
      console.error('Login failed:', error);
      // Error handling is managed by axios interceptor/notification
    } finally {
      setLoading(false);
    }
  };


  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 6 }}>
      <Paper elevation={0} sx={{ p: 4, width: '100%', maxWidth: 450, borderRadius: 3, border: '1px solid #E2ECF5', boxShadow: '0 8px 24px rgba(0,0,0,0.04)' }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <BrandLogo sx={{ mb: 2 }} />
          <Typography variant="h5" sx={{ fontWeight: 900, color: 'primary.main', mb: 0.5 }}>
            Welcome Back
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Sign in to your e-commerce account &amp; portal
          </Typography>
        </Box>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              type="email"
              label="Email Address"
              autoComplete="username"
              slotProps={{ htmlInput: { inputMode: 'email' } }}
              {...register('email')}
              error={!!errors.email}
              helperText={errors.email?.message}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              {...register('password')}
              error={!!errors.password}
              helperText={errors.password?.message}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }
              }}
            />
          </Box>


          <Box sx={{ textAlign: 'right', mb: 3 }}>
            <Link component={RouterLink} to="/forgot-password" variant="body2" sx={{ fontWeight: 600, textDecoration: 'none' }}>
              Forgot Password?
            </Link>
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            startIcon={<LoginIcon />}
            sx={{ py: 1.5, borderRadius: 2, fontWeight: 700 }}
          >
            {loading ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        <Box sx={{ my: 3, display: 'flex', alignItems: 'center' }}>
          <Divider sx={{ flex: 1 }} />
          <Typography variant="caption" color="text.secondary" sx={{ px: 2, fontWeight: 600 }}>
            OR
          </Typography>
          <Divider sx={{ flex: 1 }} />
        </Box>

        <GoogleLoginButton text="signin_with" />

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Don't have an account?{' '}
            <Link 
              component={RouterLink} 
              to={(() => {
                const from = location.state?.from || new URLSearchParams(location.search).get('redirect') || '/user/dashboard';
                return from !== '/user/dashboard' ? `/register?redirect=${encodeURIComponent(from)}` : '/register';
              })()} 
              state={{ from: location.state?.from || new URLSearchParams(location.search).get('redirect') }}
              sx={{ fontWeight: 700, textDecoration: 'none' }}
            >
              Create Account
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default Login;
