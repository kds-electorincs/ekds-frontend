import React from 'react';
import { Fab, Tooltip } from '@mui/material';
import { FaWhatsapp } from 'react-icons/fa';
import { WHATSAPP_NUMBER, WHATSAPP_MESSAGE } from '../../constants/whatsapp';

const FloatingWhatsAppButton = () => {
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

  return (
    <Tooltip title="Chat with us on WhatsApp" placement="left" arrow>
      <Fab
        component="a"
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        sx={{
          position: 'fixed',
          bottom: 'max(16px, env(safe-area-inset-bottom))',
          right: 'max(16px, env(safe-area-inset-right))',
          zIndex: 'var(--z-modal)',
          backgroundColor: '#25D366',
          color: '#FFFFFF',
          width: { xs: 48, md: 56 },
          height: { xs: 48, md: 56 },
          boxShadow: 'var(--shadow-md)',
          transition: 'transform var(--duration-fast) ease, background-color var(--duration-fast) ease',
          '&:hover': {
            backgroundColor: '#128C7E',
            transform: 'scale(1.06)',
            boxShadow: 'var(--shadow-lg)',
          },
          '&:active': {
            transform: 'scale(0.96)',
          },
        }}
      >
        <FaWhatsapp style={{ fontSize: '26px' }} aria-hidden="true" />
      </Fab>
    </Tooltip>
  );
};

export default FloatingWhatsAppButton;
