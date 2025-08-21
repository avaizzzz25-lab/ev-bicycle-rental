import React from 'react';
import {
  Container,
  Box,
  Typography,
  Button,
  Paper
} from '@mui/material';
import {
  DirectionsBike,
  Home,
  ArrowBack
} from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Paper
        elevation={3}
        sx={{
          p: 6,
          textAlign: 'center',
          borderRadius: 3
        }}
      >
        <DirectionsBike 
          sx={{ 
            fontSize: 120, 
            color: 'primary.main', 
            mb: 2,
            opacity: 0.7
          }} 
        />
        
        <Typography 
          variant="h1" 
          component="h1" 
          sx={{ 
            fontSize: { xs: '4rem', md: '6rem' },
            fontWeight: 'bold',
            color: 'primary.main',
            mb: 2
          }}
        >
          404
        </Typography>
        
        <Typography variant="h4" component="h2" fontWeight="bold" gutterBottom>
          Oops! Page Not Found
        </Typography>
        
        <Typography 
          variant="body1" 
          color="text.secondary" 
          sx={{ mb: 4, maxWidth: 500, mx: 'auto' }}
        >
          Looks like you've taken a wrong turn! The page you're looking for 
          doesn't exist or may have been moved. Don't worry, let's get you 
          back on track.
        </Typography>

        <Box 
          sx={{ 
            display: 'flex', 
            gap: 2, 
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}
        >
          <Button
            onClick={() => navigate(-1)}
            variant="outlined"
            size="large"
            startIcon={<ArrowBack />}
            sx={{ px: 4 }}
          >
            Go Back
          </Button>
          
          <Button
            component={RouterLink}
            to="/"
            variant="contained"
            size="large"
            startIcon={<Home />}
            sx={{ px: 4 }}
          >
            Go Home
          </Button>
        </Box>

        <Box sx={{ mt: 4, pt: 4, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="body2" color="text.secondary">
            Need help? Contact our support team at{' '}
            <Typography 
              component="a" 
              href="mailto:support@evbikerental.com"
              sx={{ 
                color: 'primary.main', 
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' }
              }}
            >
              support@evbikerental.com
            </Typography>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default NotFoundPage;
