import { useState, useEffect } from 'react';
import {
  Box, Paper, Typography, Button, Stack, Switch, FormControlLabel, Divider, Link
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import {
  getStoredConsent,
  saveAndApplyConsent,
  OPEN_COOKIE_SETTINGS_EVENT,
} from '../../lib/consent';

const CookieConsentBanner = () => {
  const [open, setOpen] = useState(() => !getStoredConsent());
  const [showCustomize, setShowCustomize] = useState(false);
  const [analytics, setAnalytics] = useState(() => getStoredConsent()?.analytics ?? false);
  const [marketing, setMarketing] = useState(() => getStoredConsent()?.marketing ?? false);

  useEffect(() => {
    const handleOpenPreferences = () => {
      const current = getStoredConsent();
      if (current) {
        setAnalytics(current.analytics);
        setMarketing(current.marketing);
      }
      setShowCustomize(true);
      setOpen(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenPreferences);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenPreferences);
  }, []);

  if (!open) return null;

  const handleAcceptAll = () => {
    saveAndApplyConsent({ analytics: true, marketing: true });
    setAnalytics(true);
    setMarketing(true);
    setOpen(false);
  };

  const handleRejectNonEssential = () => {
    saveAndApplyConsent({ analytics: false, marketing: false });
    setAnalytics(false);
    setMarketing(false);
    setOpen(false);
  };

  const handleSaveCustom = () => {
    saveAndApplyConsent({ analytics, marketing });
    setOpen(false);
  };

  return (
    <Box
      role="dialog"
      aria-modal="false"
      aria-label="Cookie and privacy preferences"
      sx={{
        position: 'fixed',
        bottom: 'max(16px, env(safe-area-inset-bottom))',
        left: { xs: 12, sm: 24 },
        right: { xs: 12, sm: 'auto' },
        maxWidth: 460,
        zIndex: 'var(--z-toast)',
      }}
    >
      <Paper
        elevation={8}
        sx={{
          p: 2.5,
          borderRadius: '14px',
          border: '1px solid var(--border-subtle)',
          bgcolor: 'var(--surface-card)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'primary.main', mb: 0.75 }}>
          Cookie &amp; Privacy Preferences
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.55 }}>
          We use essential cookies for cart and security, and optional analytics cookies to improve our catalog experience. Read our{' '}
          <Link component={RouterLink} to="/privacy-policy" underline="always" sx={{ fontWeight: 600 }}>
            Privacy Policy
          </Link>
          .
        </Typography>

        {showCustomize && (
          <Box sx={{ mb: 2, p: 1.5, bgcolor: 'var(--surface-muted)', borderRadius: '10px' }}>
            <FormControlLabel
              control={<Switch checked disabled size="small" />}
              label={
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Essential (Cart, Auth &amp; Security) — Always On
                </Typography>
              }
            />
            <Divider sx={{ my: 0.75 }} />
            <FormControlLabel
              control={
                <Switch
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  size="small"
                  inputProps={{ 'aria-label': 'Enable analytics cookies' }}
                />
              }
              label={
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Analytics (GA4 performance &amp; search insights)
                </Typography>
              }
            />
            <FormControlLabel
              control={
                <Switch
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                  size="small"
                  inputProps={{ 'aria-label': 'Enable marketing cookies' }}
                />
              }
              label={
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Marketing (Campaign attribution)
                </Typography>
              }
            />
          </Box>
        )}

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} useFlexGap flexWrap="wrap">
          <Button
            variant="outlined"
            color="primary"
            onClick={handleRejectNonEssential}
            sx={{ flex: 1, minHeight: 44, whiteSpace: 'nowrap' }}
          >
            Reject Non-Essential
          </Button>
          {showCustomize ? (
            <Button
              variant="contained"
              color="primary"
              onClick={handleSaveCustom}
              sx={{ flex: 1, minHeight: 44, whiteSpace: 'nowrap' }}
            >
              Save Preferences
            </Button>
          ) : (
            <Button
              variant="text"
              color="primary"
              onClick={() => setShowCustomize(true)}
              sx={{ minHeight: 44, whiteSpace: 'nowrap' }}
            >
              Customize
            </Button>
          )}
          <Button
            variant="contained"
            color="primary"
            onClick={handleAcceptAll}
            sx={{ flex: 1, minHeight: 44, whiteSpace: 'nowrap' }}
          >
            Accept All
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
};

export default CookieConsentBanner;
