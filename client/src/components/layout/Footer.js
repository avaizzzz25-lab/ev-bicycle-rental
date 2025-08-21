import React from 'react';
import {
  Box,
  Container,
  Grid,
  Typography,
  Link,
  IconButton,
  Divider
} from '@mui/material';
import {
  DirectionsBike,
  Facebook,
  Twitter,
  Instagram,
  LinkedIn,
  Email,
  Phone,
  LocationOn
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    company: [
      { text: 'About Us', href: '/about' },
      { text: 'How It Works', href: '/how-it-works' },
      { text: 'Careers', href: '/careers' },
      { text: 'Press', href: '/press' }
    ],
    support: [
      { text: 'Help Center', href: '/help' },
      { text: 'Safety', href: '/safety' },
      { text: 'Contact Us', href: '/contact' },
      { text: 'Report Issue', href: '/report' }
    ],
    legal: [
      { text: 'Terms of Service', href: '/terms' },
      { text: 'Privacy Policy', href: '/privacy' },
      { text: 'Cookie Policy', href: '/cookies' },
      { text: 'Accessibility', href: '/accessibility' }
    ]
  };

  const socialLinks = [
    { icon: <Facebook />, href: 'https://facebook.com', label: 'Facebook' },
    { icon: <Twitter />, href: 'https://twitter.com', label: 'Twitter' },
    { icon: <Instagram />, href: 'https://instagram.com', label: 'Instagram' },
    { icon: <LinkedIn />, href: 'https://linkedin.com', label: 'LinkedIn' }
  ];

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'grey.900',
        color: 'white',
        py: 6,
        mt: 'auto'
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          {/* Brand Section */}
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <DirectionsBike sx={{ fontSize: 32, mr: 1 }} />
              <Typography variant="h5" fontWeight="bold">
                EV Bike Rental
              </Typography>
            </Box>
            
            <Typography variant="body2" sx={{ mb: 3, opacity: 0.8 }}>
              The future of urban transportation. Rent premium electric bicycles 
              for a cleaner, faster, and more enjoyable way to explore the city.
            </Typography>

            {/* Contact Info */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Email sx={{ fontSize: 16 }} />
                <Typography variant="body2">
                  support@evbikerental.com
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Phone sx={{ fontSize: 16 }} />
                <Typography variant="body2">
                  +1 (555) 123-4567
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationOn sx={{ fontSize: 16 }} />
                <Typography variant="body2">
                  New York, NY
                </Typography>
              </Box>
            </Box>
          </Grid>

          {/* Links Sections */}
          <Grid item xs={12} sm={4} md={2}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Company
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {footerLinks.company.map((link, index) => (
                <Link
                  key={index}
                  component={RouterLink}
                  to={link.href}
                  color="inherit"
                  sx={{
                    textDecoration: 'none',
                    opacity: 0.8,
                    '&:hover': { opacity: 1, textDecoration: 'underline' }
                  }}
                >
                  <Typography variant="body2">
                    {link.text}
                  </Typography>
                </Link>
              ))}
            </Box>
          </Grid>

          <Grid item xs={12} sm={4} md={2}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Support
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {footerLinks.support.map((link, index) => (
                <Link
                  key={index}
                  component={RouterLink}
                  to={link.href}
                  color="inherit"
                  sx={{
                    textDecoration: 'none',
                    opacity: 0.8,
                    '&:hover': { opacity: 1, textDecoration: 'underline' }
                  }}
                >
                  <Typography variant="body2">
                    {link.text}
                  </Typography>
                </Link>
              ))}
            </Box>
          </Grid>

          <Grid item xs={12} sm={4} md={2}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Legal
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {footerLinks.legal.map((link, index) => (
                <Link
                  key={index}
                  component={RouterLink}
                  to={link.href}
                  color="inherit"
                  sx={{
                    textDecoration: 'none',
                    opacity: 0.8,
                    '&:hover': { opacity: 1, textDecoration: 'underline' }
                  }}
                >
                  <Typography variant="body2">
                    {link.text}
                  </Typography>
                </Link>
              ))}
            </Box>
          </Grid>

          {/* Social Media */}
          <Grid item xs={12} md={2}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Follow Us
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {socialLinks.map((social, index) => (
                <IconButton
                  key={index}
                  component="a"
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  sx={{
                    color: 'white',
                    '&:hover': {
                      bgcolor: 'primary.main',
                      transform: 'translateY(-2px)'
                    },
                    transition: 'all 0.2s'
                  }}
                >
                  {social.icon}
                </IconButton>
              ))}
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 4, borderColor: 'grey.700' }} />

        {/* Bottom Section */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            © {currentYear} EV Bike Rental. All rights reserved.
          </Typography>
          
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Made with ❤️ for a sustainable future
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
