import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Alert,
  Box,
  Typography,
  InputAdornment,
  IconButton,
  CircularProgress,
  Link,
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  LockReset as LockResetIcon,
} from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { userService } from '../../services/apiServices';
import { useAuth } from '../../context/AuthContext';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#])[A-Za-z\d@$!%*?&^#]{8,}$/;

const ChangePasswordDialog = ({ open, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [noPasswordReason, setNoPasswordReason] = useState(false);

  const resetForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    setNoPasswordReason(false);
  };

  const handleClose = () => {
    if (submitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setNoPasswordReason(false);

    if (!currentPassword) {
      setError('Current password is required.');
      return;
    }
    if (!PASSWORD_REGEX.test(newPassword)) {
      setError(
        'New password must be 8+ characters with at least 1 uppercase, 1 lowercase, 1 digit, and 1 special character from @$!%*?&^# (no other characters allowed).'
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await userService.changePassword({ currentPassword, newPassword });
      // On 204 ALL sessions are revoked: clear tokens, go to login
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('refreshToken');
      sessionStorage.removeItem('user');
      try {
        await logout();
      } catch (_) {
        // ignore if already revoked
      }
      toast.success('Password changed, please log in again');
      resetForm();
      onClose();
      navigate('/login', { replace: true });
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data || {};
      const detail = data.detail || data.message || err.message || 'Failed to change password';
      const reason = data.reason;

      if (status === 409 && reason === 'NO_PASSWORD') {
        setNoPasswordReason(true);
        setError('This account uses Google Sign-In and has no local password. Use Forgot Password to set one.');
      } else if (status === 409 && reason === 'SAME_AS_CURRENT') {
        setError('New password must be different from your current password.');
      } else if (status === 401) {
        setError(detail || 'Current password is incorrect.');
      } else if (status === 429) {
        setError('Too many attempts. Please wait before trying again.');
      } else {
        setError(detail);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
          <LockResetIcon color="primary" /> Change Password
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 0.5 }}>
            {error && (
              <Alert severity="error">
                {error}
                {noPasswordReason && (
                  <Box sx={{ mt: 1 }}>
                    <Link component={RouterLink} to="/forgot-password" onClick={handleClose} underline="always">
                      Go to Password Reset
                    </Link>
                  </Box>
                )}
              </Alert>
            )}

            <TextField
              label="Current Password"
              type={showCurrent ? 'text' : 'password'}
              fullWidth
              size="small"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setShowCurrent((v) => !v)}>
                      {showCurrent ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="New Password"
              type={showNew ? 'text' : 'password'}
              fullWidth
              size="small"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              helperText="8+ chars: uppercase, lowercase, digit, and @$!%*?&^#"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setShowNew((v) => !v)}>
                      {showNew ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Confirm New Password"
              type={showNew ? 'text' : 'password'}
              fullWidth
              size="small"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />

            <Typography variant="caption" color="text.secondary">
              Changing your password revokes all active sessions (including sudo) and redirects to login.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : null}
          >
            {submitting ? 'Updating...' : 'Update Password'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ChangePasswordDialog;
