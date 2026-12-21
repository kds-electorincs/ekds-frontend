import { useState, useEffect } from 'react';
import {
  Box, Container, Grid, Typography, Link, Divider, Stack, IconButton, Chip, InputBase, Button
} from '@mui/material';
import {
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  VerifiedUser as ShieldIcon,
  LocalShipping as ShippingIcon,
  HeadsetMic as SupportIcon,
  Lock as LockIcon,
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  LinkedIn as LinkedInIcon,
  Instagram as InstagramIcon,
  Send as SendIcon,
  Gavel as GrievanceIcon
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import notification from '../../utils/notification';
import { privacyService } from '../../services/apiServices';
import { openCookiePreferences } from '../../lib/consent';
import { track } from '../../lib/analytics';
import { getAttributionParams } from '../../lib/utm';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [officerContact, setOfficerContact] = useState(null);

  useEffect(() => {
    privacyService.getContact()
      .then((res) => setOfficerContact(res))
      .catch(() => { });
  }, []);

  const isPlaceholder = (val) => {
    if (!val || typeof val !== 'string') return true;
    const upper = val.toUpperCase();
    return upper.includes('PLACEHOLDER') || upper.includes('.INVALID');
  };

  const dpoEmail = !isPlaceholder(officerContact?.email) ? officerContact.email : 'Prakash@kdselectronics.com';
  const dpoPhone = !isPlaceholder(officerContact?.phone) ? officerContact.phone : '+91 99258 01333';
  const dpoAddress = !isPlaceholder(officerContact?.address)
    ? officerContact.address
    : 'K&DS Electronic Limited, MM Enterprise, 7-Maninagar Main Rd, near Ashok Garden, Mavadi Plot, Rajkot, Gujarat 360004';

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      track('generate_lead', {
        form_id: 'newsletter_form',
        form_name: 'Component Insights Newsletter',
        lead_type: 'newsletter',
        ...getAttributionParams(),
      });
      notification.success('Thank you for subscribing to KDS Industrial Insights!');
      setEmail('');
    }
  };

  return (
    <Box
      component="footer"
      sx={{
        background: 'linear-gradient(180deg, #0F172A 0%, #090D16 100%)',
        color: '#ffffff',
        pt: 8,
        pb: 4,
        borderTop: '1px solid rgba(143, 182, 216, 0.2)',
        position: 'relative'
      }}
    >
      {/* 0. Newsletter Subscription CTA Banner */}
      <Container maxWidth="lg" sx={{ mb: 6 }}>
        <Box
          sx={{
            background: 'linear-gradient(135deg, #16243C 0%, #243A5E 100%)',
            borderRadius: 4,
            p: { xs: 3, md: 5 },
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            border: '1px solid rgba(255,255,255,0.15)',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 3
          }}
        >
          <Box sx={{ maxWidth: 500 }}>
            <Typography variant="h5" sx={{ fontWeight: 900, mb: 1, letterSpacing: '-0.02em', color: '#ffffff' }}>
              Subscribe to Component Insights
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>
              Get weekly inventory drop notifications, BOM market trends, and exclusive B2B price break updates directly to your inbox.
            </Typography>
          </Box>

          <Box
            component="form"
            onSubmit={handleSubscribe}
            sx={{
              display: 'flex',
              width: { xs: '100%', md: 420 },
              maxWidth: '100%',
              gap: 1,
              bgcolor: 'rgba(255,255,255,0.1)',
              p: 0.75,
              borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.2)'
            }}
          >
            <InputBase
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="Enter your engineer email..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              slotProps={{ input: { 'aria-label': 'Engineer email address for newsletter' } }}
              sx={{ ml: 1.5, flex: 1, minWidth: 0, color: 'white', fontSize: '1rem' }}
            />
            <Button
              type="submit"
              variant="contained"
              endIcon={<SendIcon fontSize="small" />}
              sx={{
                bgcolor: '#8FB6D8',
                color: '#0F172A',
                fontWeight: 800,
                px: 2.5,
                borderRadius: '8px',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                '&:hover': { bgcolor: '#ffffff' }
              }}
            >
              Join
            </Button>
          </Box>
        </Box>
      </Container>

      {/* 1. Value Proposition / Trust Banner Strip */}
      <Container maxWidth="lg" sx={{ mb: 6 }}>
        <Grid container spacing={3} sx={{ pb: 6, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: 'rgba(143, 182, 216, 0.15)', color: '#8FB6D8', border: '1px solid rgba(143, 182, 216, 0.3)' }}>
                <ShippingIcon fontSize="large" />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Express Worldwide Delivery</Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>Same-day dispatch for in-stock orders</Typography>
              </Box>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: 'rgba(143, 182, 216, 0.15)', color: '#8FB6D8', border: '1px solid rgba(143, 182, 216, 0.3)' }}>
                <ShieldIcon fontSize="large" />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>100% Genuine Components</Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>Factory certified &amp; lot traceable</Typography>
              </Box>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: 'rgba(143, 182, 216, 0.15)', color: '#8FB6D8', border: '1px solid rgba(143, 182, 216, 0.3)' }}>
                <SupportIcon fontSize="large" />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>24/7 Procurement Support</Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>Dedicated OEM engineering team</Typography>
              </Box>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: 'rgba(143, 182, 216, 0.15)', color: '#8FB6D8', border: '1px solid rgba(143, 182, 216, 0.3)' }}>
                <LockIcon fontSize="large" />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Encrypted B2B Payments</Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>ISO 27001 &amp; Razorpay Secured</Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* 2. Main Navigation & Information Directory */}
      <Container maxWidth="lg">
        <Grid container spacing={4} sx={{ mb: 6 }}>

          {/* Brand Info & Summary */}
          <Grid size={{ xs: 12, md: 4 }}>
            <BrandLogo light sx={{ mb: 2.5 }} />
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 3, lineHeight: 1.7, pr: { md: 4 } }}>
              KDS Electronics is a premier franchised distributor of active, passive, and electromechanical components serving electronics OEMs, contract manufacturers, and research institutions worldwide.
            </Typography>
            <Stack direction="row" spacing={1}>
              <IconButton
                component="a"
                href="https://www.linkedin.com/company/kds-electronics/"
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                sx={{ color: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,0.2)', '&:hover': { bgcolor: '#8FB6D8', color: '#0F172A' } }}
              >
                <LinkedInIcon fontSize="small" />
              </IconButton>
              <IconButton
                component="a"
                href="https://www.instagram.com/kds.electronics"
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                sx={{ color: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,0.2)', '&:hover': { bgcolor: '#8FB6D8', color: '#0F172A' } }}
              >
                <InstagramIcon fontSize="small" />
              </IconButton>
            </Stack>
          </Grid>

          {/* Quick Shop Links */}
          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 2.5, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8FB6D8' }}>
              Shop &amp; Discover
            </Typography>
            <Stack spacing={1.5}>
              <Link component={RouterLink} to="/products" color="inherit" underline="hover" variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: 'white' } }}>
                All Catalog Parts
              </Link>
              <Link component={RouterLink} to="/products?filter=in-stock" color="inherit" underline="hover" variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: 'white' } }}>
                Ready to Ship (In Stock)
              </Link>
              <Link component={RouterLink} to="/user/quotations" color="inherit" underline="hover" variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: 'white' } }}>
                Request B2B Quote
              </Link>
            </Stack>
          </Grid>

          {/* Customer Care Links */}
          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 2.5, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8FB6D8' }}>
              Customer Care
            </Typography>
            <Stack spacing={1.5}>
              <Link component={RouterLink} to="/user/orders" color="inherit" underline="hover" variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: 'white' } }}>
                Track Order
              </Link>
              <Link component={RouterLink} to="/contact" color="inherit" underline="hover" variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: 'white' } }}>
                Contact Support
              </Link>
              <Link component={RouterLink} to="/user/dashboard" color="inherit" underline="hover" variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: 'white' } }}>
                Procurement Portal
              </Link>
            </Stack>
          </Grid>

          {/* Mandatory DPDP Section 4.1 Legal & Privacy Links */}
          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 2.5, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8FB6D8' }}>
              Privacy &amp; DPDP
            </Typography>
            <Stack spacing={1.5}>
              <Link component={RouterLink} to="/privacy-notice" color="inherit" underline="hover" variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: 'white' } }}>
                Privacy Notice
              </Link>
              <Link component={RouterLink} to="/privacy-grievance" color="inherit" underline="hover" variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: 'white' } }}>
                Raise a Grievance
              </Link>
              <Link component={RouterLink} to="/user/profile" color="inherit" underline="hover" variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: 'white' } }}>
                Data Rights Portal
              </Link>
              <Link component={RouterLink} to="/privacy-policy" color="inherit" underline="hover" variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: 'white' } }}>
                DPDP Policy
              </Link>
            </Stack>
          </Grid>

          {/* Dynamic DPO Contact Details */}
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 2.5, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8FB6D8' }}>
              Data Protection Officer
            </Typography>
            <Stack spacing={2}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <EmailIcon sx={{ color: '#8FB6D8', fontSize: 18, mt: 0.2 }} />
                <Box>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block' }}>DPO Email</Typography>
                  <Typography
                    component="a"
                    href={`mailto:${dpoEmail}`}
                    variant="body2"
                    sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline', color: '#8FB6D8' } }}
                  >
                    {dpoEmail}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <PhoneIcon sx={{ color: '#8FB6D8', fontSize: 18, mt: 0.2 }} />
                <Box>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block' }}>DPO Hotline</Typography>
                  <Typography
                    component="a"
                    href={`tel:${dpoPhone.replace(/\s+/g, '')}`}
                    variant="body2"
                    sx={{ fontWeight: 700, fontSize: '0.8rem', color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline', color: '#8FB6D8' } }}
                  >
                    {dpoPhone}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <LocationIcon sx={{ color: '#8FB6D8', fontSize: 18, mt: 0.2 }} />
                <Box>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block' }}>Office Address</Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', display: 'block', lineHeight: 1.4 }}>
                    {dpoAddress}
                  </Typography>
                </Box>
              </Box>
            </Stack>
          </Grid>
        </Grid>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mb: 3 }} />

        {/* 3. Technology Partner Credits & Payment Bar */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            mb: 2.5
          }}
        >
          {/* Service Credits: Meilisearch & Razorpay */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', justifyContent: { xs: 'center', md: 'flex-start' } }}>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700, fontSize: '0.68rem', mr: 0.5 }}>
              Infrastructure
            </Typography>

            {/* Meilisearch Credit Badge */}
            <Box
              component="a"
              href="https://www.meilisearch.com"
              target="_blank"
              rel="noopener noreferrer"
              title="Ultra-fast product search powered by Meilisearch"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.6,
                borderRadius: 2,
                bgcolor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: 'rgba(255, 255, 255, 0.85)',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: 'rgba(255, 71, 126, 0.12)',
                  borderColor: '#FF477E',
                  color: '#ffffff',
                  transform: 'translateY(-1px)',
                  boxShadow: '0 4px 12px rgba(255, 71, 126, 0.2)'
                }
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 19L8 5H10.5L5.5 19H3Z" fill="#FF477E" />
                <path d="M9.5 19L14.5 5H17L12 19H9.5Z" fill="#FF5C8A" />
                <path d="M16 19L21 5H23.5L18.5 19H16Z" fill="#FF7096" />
              </svg>
              <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.72rem', letterSpacing: '0.01em' }}>
                Search by <span style={{ fontWeight: 800, color: '#FF7096' }}>Meilisearch</span>
              </Typography>
            </Box>

            {/* Razorpay Credit Badge */}
            <Box
              component="a"
              href="https://razorpay.com"
              target="_blank"
              rel="noopener noreferrer"
              title="Secure PCI-DSS compliant payments powered by Razorpay"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.6,
                borderRadius: 2,
                bgcolor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: 'rgba(255, 255, 255, 0.85)',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: 'rgba(12, 131, 253, 0.12)',
                  borderColor: '#0C83FD',
                  color: '#ffffff',
                  transform: 'translateY(-1px)',
                  boxShadow: '0 4px 12px rgba(12, 131, 253, 0.2)'
                }
              }}
            >
              <svg width="18" height="18" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.4 3L8.8 17.5H16.4L13.2 29L26.8 14.5H19.2L22.4 3Z" fill="#0C83FD" />
                <path d="M19.2 14.5L22.4 3L16 10.2L13.8 14.5H19.2Z" fill="#0256B3" />
              </svg>
              <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.72rem', letterSpacing: '0.01em' }}>
                Secured by <span style={{ fontWeight: 800, color: '#58A6FF' }}>Razorpay</span>
              </Typography>
            </Box>
          </Box>

          {/* Payment Badges */}
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Chip label="VISA" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.08)', color: 'white', fontWeight: 700, fontSize: '0.7rem' }} />
            <Chip label="MASTERCARD" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.08)', color: 'white', fontWeight: 700, fontSize: '0.7rem' }} />
            <Chip label="UPI" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.08)', color: 'white', fontWeight: 700, fontSize: '0.7rem' }} />
            <Chip label="NET BANKING" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.08)', color: 'white', fontWeight: 700, fontSize: '0.7rem' }} />
          </Box>
        </Box>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)', mb: 2 }} />

        {/* 4. Bottom Legal & Copyright Bar */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
            &copy; {new Date().getFullYear()} KDS Electronics Industrial Supply Ltd. All rights reserved.
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link
              component="button"
              type="button"
              onClick={() => {
                track('cta_click', { cta_text: 'Manage Cookies', cta_location: 'footer', destination: 'cookie_preferences' });
                openCookiePreferences();
              }}
              sx={{
                color: '#CFE3F1',
                fontSize: '0.75rem',
                fontWeight: 600,
                textDecoration: 'underline',
                cursor: 'pointer',
                background: 'none',
                border: 'none',
                p: 0,
              }}
            >
              Manage Cookies
            </Link>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              ISO 9001:2015 &amp; ISO 27001 Certified
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
