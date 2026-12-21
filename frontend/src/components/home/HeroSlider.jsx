import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Button, IconButton, Chip, Stack } from '@mui/material';
import { 
  ArrowBackIosNew as PrevIcon, 
  ArrowForwardIos as NextIcon,
  ShoppingBag as ShopIcon
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import heroSemiconductor from '../../assets/hero_semiconductor.webp';
import heroBom from '../../assets/hero_bom.webp';
import heroIso from '../../assets/hero_iso.webp';

const SLIDES = [
  {
    id: 1,
    badge: 'NEW SEASON RELEASE',
    title: 'High-Precision Electronic Components & Spares',
    subtitle: 'Over 500,000 factory-tested semiconductors, microcontrollers, and passive components in stock for immediate worldwide dispatch.',
    primaryCtaText: 'Shop All Components',
    primaryCtaLink: '/products',
    secondaryCtaText: 'Browse Ready to Ship',
    secondaryCtaLink: '/products?filter=in-stock',
    bgColor: '#16243C',
    gradient: 'linear-gradient(135deg, #16243C 0%, #243A5E 50%, #0F172A 100%)',
    accentColor: '#8FB6D8',
    image: heroSemiconductor
  },
  {
    id: 2,
    badge: 'ENTERPRISE B2B SOLUTIONS',
    title: 'Automated Bill of Materials (BOM) Quotations',
    subtitle: 'Upload your OEM component list to receive instant volume price breaks, lot traceability data, and 24-hour engineer approval.',
    primaryCtaText: 'Request B2B Quote',
    primaryCtaLink: '/user/quotations',
    secondaryCtaText: 'Explore Categories',
    secondaryCtaLink: '/products',
    bgColor: '#0F172A',
    gradient: 'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #090D16 100%)',
    accentColor: '#38BDF8',
    image: heroBom
  },
  {
    id: 3,
    badge: 'ISO 9001:2015 CERTIFIED',
    title: 'Guaranteed Genuine Factory Traceability',
    subtitle: 'Direct franchised supply chain partner for leading semiconductor manufacturers. 100% anti-counterfeit protection guaranteed.',
    primaryCtaText: 'Discover Brand Partners',
    primaryCtaLink: '/about',
    secondaryCtaText: 'Shop New Arrivals',
    secondaryCtaLink: '/products',
    bgColor: '#111B2C',
    gradient: 'linear-gradient(135deg, #111B2C 0%, #243A5E 55%, #0F172A 100%)',
    accentColor: '#8FB6D8',
    image: heroIso
  }
];

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const handleNext = () => {
    setDirection(1);
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  };

  const handlePrev = () => {
    setDirection(-1);
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const slide = SLIDES[currentSlide];

  const variants = {
    enter: (direction) => ({
      x: direction > 0 ? 100 : -100,
      opacity: 0,
      scale: 0.98
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
    },
    exit: (direction) => ({
      x: direction < 0 ? 100 : -100,
      opacity: 0,
      scale: 0.98,
      transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
    })
  };

  return (
    <Box
      component="section"
      aria-label="Featured solutions"
      sx={{
        position: 'relative',
        width: '100%',
        minHeight: { xs: 420, sm: 460, md: 500 },
        background: slide.gradient,
        color: '#ffffff',
        overflow: 'hidden',
        transition: 'background 400ms ease',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        mb: 6
      }}
    >
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 }, px: { xs: 2.5, sm: 3, md: 8 }, position: 'relative', zIndex: 2 }}>
        <AnimatePresence custom={direction} mode="wait">
          <motion.div
            key={currentSlide}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            style={{ width: '100%' }}
          >
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.2fr 0.8fr' }, gap: 4, alignItems: 'center' }}>
              
              {/* Slide Text Content */}
              <Box>
                <Chip
                  label={slide.badge}
                  size="small"
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.14)',
                    color: slide.accentColor,
                    fontWeight: 800,
                    fontSize: '0.75rem',
                    letterSpacing: '0.08em',
                    border: `1px solid ${slide.accentColor}44`,
                    px: 1.25,
                    py: 0.5,
                    mb: 2
                  }}
                />

                <Typography
                  variant="h1"
                  sx={{
                    fontSize: 'var(--text-display)',
                    fontWeight: 800,
                    lineHeight: 1.15,
                    mb: 2,
                    letterSpacing: '-0.02em'
                  }}
                >
                  {slide.title}
                </Typography>

                <Typography
                  variant="body1"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.88)',
                    fontSize: 'var(--text-lg)',
                    mb: 3.5,
                    lineHeight: 1.6,
                    maxWidth: '60ch'
                  }}
                >
                  {slide.subtitle}
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Button
                    component={RouterLink}
                    to={slide.primaryCtaLink}
                    data-track="cta"
                    data-track-location="hero_slider"
                    data-track-label={slide.primaryCtaText}
                    variant="contained"
                    size="large"
                    startIcon={<ShopIcon />}
                    sx={{
                      bgcolor: slide.accentColor,
                      color: '#0F172A',
                      fontWeight: 800,
                      px: 3,
                      borderRadius: '10px',
                      '&:hover': { bgcolor: '#ffffff', color: '#0F172A' }
                    }}
                  >
                    {slide.primaryCtaText}
                  </Button>

                  <Button
                    component={RouterLink}
                    to={slide.secondaryCtaLink}
                    data-track="cta"
                    data-track-location="hero_slider"
                    data-track-label={slide.secondaryCtaText}
                    variant="outlined"
                    size="large"
                    sx={{
                      color: '#ffffff',
                      borderColor: 'rgba(255, 255, 255, 0.45)',
                      fontWeight: 700,
                      px: 3,
                      borderRadius: '10px',
                      '&:hover': { borderColor: '#ffffff', bgcolor: 'rgba(255, 255, 255, 0.12)' }
                    }}
                  >
                    {slide.secondaryCtaText}
                  </Button>
                </Stack>
              </Box>

              {/* Slide Visual Image Card */}
              <Box
                sx={{
                  display: { xs: 'none', md: 'flex' },
                  justifyContent: 'center',
                  alignItems: 'center',
                  position: 'relative'
                }}
              >
                <Box
                  sx={{
                    width: '100%',
                    aspectRatio: '16 / 10',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-lg)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    bgcolor: '#0F172A'
                  }}
                >
                  <Box
                    component="img"
                    src={slide.image}
                    alt={slide.title}
                    width={520}
                    height={325}
                    loading="eager"
                    fetchPriority={currentSlide === 0 ? 'high' : 'auto'}
                    decoding="async"
                    sx={{
                      width: '100%',
                      height: '100%',
                      display: 'block',
                      objectFit: 'cover'
                    }}
                  />
                </Box>
              </Box>
            </Box>
          </motion.div>
        </AnimatePresence>

        {/* Mobile Bottom Controls (prevents arrows from overlapping hero text on <900px) */}
        <Box
          sx={{
            display: { xs: 'flex', md: 'none' },
            alignItems: 'center',
            justifyContent: 'space-between',
            mt: 3.5,
            pt: 2,
            borderTop: '1px solid rgba(255,255,255,0.12)'
          }}
        >
          <IconButton
            onClick={handlePrev}
            aria-label="Previous slide"
            sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}
          >
            <PrevIcon fontSize="small" />
          </IconButton>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {SLIDES.map((_, idx) => (
              <IconButton
                key={idx}
                onClick={() => {
                  setDirection(idx > currentSlide ? 1 : -1);
                  setCurrentSlide(idx);
                }}
                aria-label={`Go to slide ${idx + 1}`}
                aria-current={currentSlide === idx ? 'true' : undefined}
                sx={{ p: 1, minWidth: 32, minHeight: 32 }}
              >
                <Box
                  sx={{
                    width: currentSlide === idx ? 24 : 8,
                    height: 8,
                    borderRadius: 4,
                    bgcolor: currentSlide === idx ? slide.accentColor : 'rgba(255,255,255,0.4)',
                    transition: 'width 200ms ease, background-color 200ms ease'
                  }}
                />
              </IconButton>
            ))}
          </Box>
          <IconButton
            onClick={handleNext}
            aria-label="Next slide"
            sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}
          >
            <NextIcon fontSize="small" />
          </IconButton>
        </Box>
      </Container>

      {/* Desktop Side Navigation Controls */}
      <IconButton
        onClick={handlePrev}
        aria-label="Previous slide"
        sx={{
          display: { xs: 'none', md: 'inline-flex' },
          position: 'absolute',
          left: 16,
          top: '50%',
          transform: 'translateY(-50%)',
          color: 'white',
          bgcolor: 'rgba(15, 23, 42, 0.55)',
          border: '1px solid rgba(255,255,255,0.2)',
          '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.85)' },
          zIndex: 3
        }}
      >
        <PrevIcon fontSize="small" />
      </IconButton>

      <IconButton
        onClick={handleNext}
        aria-label="Next slide"
        sx={{
          display: { xs: 'none', md: 'inline-flex' },
          position: 'absolute',
          right: 16,
          top: '50%',
          transform: 'translateY(-50%)',
          color: 'white',
          bgcolor: 'rgba(15, 23, 42, 0.55)',
          border: '1px solid rgba(255,255,255,0.2)',
          '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.85)' },
          zIndex: 3
        }}
      >
        <NextIcon fontSize="small" />
      </IconButton>

      {/* Desktop Slide Indicators */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          position: 'absolute',
          bottom: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          gap: 0.5,
          zIndex: 3
        }}
      >
        {SLIDES.map((_, idx) => (
          <IconButton
            key={idx}
            onClick={() => {
              setDirection(idx > currentSlide ? 1 : -1);
              setCurrentSlide(idx);
            }}
            aria-label={`Go to slide ${idx + 1}`}
            aria-current={currentSlide === idx ? 'true' : undefined}
            sx={{ p: 1, minWidth: 36, minHeight: 36 }}
          >
            <Box
              sx={{
                width: currentSlide === idx ? 28 : 10,
                height: 8,
                borderRadius: 4,
                bgcolor: currentSlide === idx ? slide.accentColor : 'rgba(255,255,255,0.4)',
                transition: 'width 200ms ease, background-color 200ms ease'
              }}
            />
          </IconButton>
        ))}
      </Box>
    </Box>
  );
};

export default HeroSlider;
