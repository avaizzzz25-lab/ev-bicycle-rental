import React from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Button
} from '@mui/material';
import {
  DirectionsBike,
  Construction
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';

const BicyclesPage = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center' }}>
        <DirectionsBike sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
        <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
          Find Electric Bicycles
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          This page will show available bicycles on an interactive map.
        </Typography>
        
        <Paper
          sx={{
            p: 4,
            bgcolor: 'warning.light',
            color: 'warning.contrastText',
            mb: 4
          }}
        >
          <Construction sx={{ fontSize: 48, mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Coming Soon!
          </Typography>
          <Typography variant="body2">
            The bicycle management system is currently being developed. 
            This page will feature:
          </Typography>
          <Box component="ul" sx={{ textAlign: 'left', mt: 2, maxWidth: 400, mx: 'auto' }}>
            <li>Interactive map with bicycle locations</li>
            <li>Real-time availability status</li>
            <li>Battery level indicators</li>
            <li>Distance and pricing information</li>
            <li>One-click reservation system</li>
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

export default BicyclesPage;
