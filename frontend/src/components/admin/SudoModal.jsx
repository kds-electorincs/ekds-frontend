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
  CircularProgress,
} from '@mui/material';
import { Security as SecurityIcon, Email as EmailIcon } from '@mui/icons-material';
import { systemSudoService } from '../../services/apiServices';

const SudoModal = ({ open, onClose, onSuccess, onOpenChangePassword }) => {
  const [step, setStep] = useState(1); // 1 = password, 2 = 6-digit OTP
  const [password, setPassword] = useState('');
  const [challengeId, setChallengeId] = useState(null);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDefaultPassword, setIsDefaultPassword] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');

  const resetState = () => {
    setStep(1);
    setPassword('');
    setChallengeId(null);
    setOtp('');
    setError(null);
    setIsDefaultPassword(false);
    setInfoMessage('');
  };

  const handleClose = () => {
    if (loading) return;
    resetState();
    onClose();
  };

  const handleChallenge = async (e) => {
    if (e) e.preventDefault();
    setError(null);
    setIsDefaultPassword(false);

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const resp = await systemSudoService.challenge(password);
      const data = resp?.data || resp;
      setChallengeId(data.challengeId);
      setStep(2);
      setOtp('');
      setInfoMessage('We emailed you a 6-digit code. It is valid for 5 minutes.');
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data || {};
      const reason = data.reason;
      const detail = data.detail || data.message || err.message || 'Verification failed';

      if (status === 403 && reason === 'DEFAULT_PASSWORD') {
        setIsDefaultPassword(true);
        setError('You are using the default password. Please change your password before using System Variables.');
      } else if (status === 403 && reason === 'NO_PASSWORD') {
        setError('No local password is set on this account.');
      } else if (status === 403 && reason === 'NOT_SYSTEM_ADMIN') {
        setError('Only ROLE_SYSTEM_ADMIN can elevate to sudo.');
      } else if (status === 401) {
        setError(detail || 'Wrong password.');
      } else if (status === 429) {
        setError('Too many attempts. Please wait and try again.');
      } else {
        setError(detail);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError(null);

    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter the exact 6-digit code.');
      return;
    }

    setLoading(true);
    try {
      const resp = await systemSudoService.verify(challengeId, otp.trim());
      const data = resp?.data || resp;
      const token = data.sudoToken;
      const expiresAt = data.expiresAt;
      resetState();
      onSuccess(token, expiresAt);
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data || {};
      const detail = data.detail || data.message || err.message || 'Invalid or expired code';

      if (status === 401) {
        setError(detail || 'Wrong or expired code (max 5 tries per challenge).');
      } else if (status === 400) {
        setError(detail || 'Code must be 6 digits.');
      } else {
        setError(detail);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
        <SecurityIcon color="warning" /> Sudo Re-Authentication
      </DialogTitle>

      {step === 1 ? (
        <form onSubmit={handleChallenge}>
          <DialogContent dividers>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 0.5 }}>
              <Typography variant="body2" color="text.secondary">
                System Variables require sudo elevation (valid for 15 minutes). Enter your account password to receive a 6-digit email code.
              </Typography>

              {error && (
                <Alert severity="error">
                  {error}
                  {isDefaultPassword && onOpenChangePassword && (
                    <Box sx={{ mt: 1 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => {
                          handleClose();
                          onOpenChangePassword();
                        }}
                      >
                        Change Default Password Now
                      </Button>
                    </Box>
                  )}
                </Alert>
              )}

              <TextField
                label="Account Password"
                type="password"
                fullWidth
                size="small"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={handleClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <EmailIcon />}
            >
              {loading ? 'Sending...' : 'Send 6-Digit Code'}
            </Button>
          </DialogActions>
        </form>
      ) : (
        <form onSubmit={handleVerify}>
          <DialogContent dividers>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 0.5 }}>
              {infoMessage && <Alert severity="info">{infoMessage}</Alert>}
              {error && <Alert severity="error">{error}</Alert>}

              <TextField
                label="6-Digit Verification Code"
                fullWidth
                size="small"
                autoFocus
                inputProps={{ maxLength: 6, inputMode: 'numeric', style: { letterSpacing: '0.25em', fontWeight: 700 } }}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
              />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Button size="small" onClick={() => setStep(1)} disabled={loading}>
                  Back
                </Button>
                <Button size="small" onClick={() => handleChallenge()} disabled={loading}>
                  Resend Code
                </Button>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={handleClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="warning"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
            >
              {loading ? 'Verifying...' : 'Verify & Unlock'}
            </Button>
          </DialogActions>
        </form>
      )}
    </Dialog>
  );
};

export default SudoModal;
