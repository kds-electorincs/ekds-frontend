import { useEffect } from 'react';
import { Box, Container, Typography, Button, Paper, Stack } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import SeoHead from '../components/common/SeoHead';
import { track } from '../lib/analytics';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    track('404_view', {
      page_path: location.pathname,
      referrer: typeof document !== 'undefined' ? document.referrer : '',
    });
  }, [location.pathname]);

  return (
    <Box sx={{ py: { xs: 8, md: 12 }, bgcolor: 'background.default' }}>
      <SeoHead
        title="Page Not Found (404) | KDS Electronics Ltd"
        description="The requested page could not be found on KDS Electronics Ltd."
        indexable={false}
      />
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 5 },
            textAlign: 'center',
            borderRadius: '16px',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <Typography variant="overline" sx={{ fontWeight: 800, color: 'primary.light', letterSpacing: '0.1em' }}>
            ERROR 404
          </Typography>
          <Typography variant="h1" sx={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: 'primary.main', mt: 1, mb: 1.5 }}>
            Page Not Found
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            The component or page at <code>{location.pathname}</code> could not be found. Browse our catalog or return to the homepage.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button component={RouterLink} to="/products" variant="contained" color="primary">
              Browse Component Catalog
            </Button>
            <Button component={RouterLink} to="/" variant="outlined" color="primary">
              Return Home
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};

export default NotFound;
