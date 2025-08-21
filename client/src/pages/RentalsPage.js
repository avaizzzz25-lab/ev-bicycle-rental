import React from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Button
} from '@mui/material';
import {
  History,
  Construction
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';

const RentalsPage = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center' }}>
        <History sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
        <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
          My Rentals
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          View your rental history and manage active rentals.
        </Typography>
        
        <Paper
          sx={{
            p: 4,
            bgcolor: 'info.light',
            color: 'info.contrastText',
            mb: 4
          }}
        >
          <Construction sx={{ fontSize: 48, mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Under Development
          </Typography>
          <Typography variant="body2">
            The rental management system is being built. 
            This page will include:
          </Typography>
          <Box component="ul" sx={{ textAlign: 'left', mt: 2, maxWidth: 400, mx: 'auto' }}>
            <li>Complete rental history</li>
            <li>Active rental management</li>
            <li>Route tracking and statistics</li>
            <li>Rental receipts and invoices</li>
            <li>Feedback and rating system</li>
          </Box>
        </Paper>

        <Button
          component={RouterLink}
          to="/dashboard"
          variant="contained"
          size="large"
        >
          Back to Dashboard
        </Button>
      </Box>
    </Container>
  );
};

export default RentalsPage;
