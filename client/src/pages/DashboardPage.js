import React from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Avatar,
  Button,
  Chip,
  LinearProgress
} from '@mui/material';
import {
  DirectionsBike,
  History,
  AccountBalanceWallet,
  TrendingUp,
  Speed,
  Eco,
  Timer,
  LocationOn
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const DashboardPage = () => {
  const { user } = useAuth();

  // Mock data - will be replaced with real data later
  const stats = [
    {
      title: 'Total Rides',
      value: user?.totalRentals || 0,
      icon: <DirectionsBike />,
      color: 'primary.main',
      change: '+12%'
    },
    {
      title: 'Distance Traveled',
      value: `${((user?.totalDistance || 0) / 1000).toFixed(1)} km`,
      icon: <Speed />,
      color: 'success.main',
      change: '+8%'
    },
    {
      title: 'Total Spent',
      value: `$${((user?.totalSpent || 0) / 100).toFixed(2)}`,
      icon: <AccountBalanceWallet />,
      color: 'warning.main',
      change: '+15%'
    },
    {
      title: 'CO₂ Saved',
      value: `${(((user?.totalDistance || 0) / 1000) * 0.21).toFixed(1)} kg`,
      icon: <Eco />,
      color: 'success.main',
      change: '+8%'
    }
  ];

  const recentActivity = [
    {
      id: 1,
      type: 'rental',
      description: 'Completed ride from Central Park to Times Square',
      duration: '25 min',
      cost: '$8.50',
      date: '2 hours ago',
      status: 'completed'
    },
    {
      id: 2,
      type: 'rental',
      description: 'Ride from Brooklyn Bridge to Manhattan',
      duration: '18 min',
      cost: '$6.25',
      date: '1 day ago',
      status: 'completed'
    },
    {
      id: 3,
      type: 'payment',
      description: 'Payment method updated',
      date: '2 days ago',
      status: 'success'
    }
  ];

  const quickActions = [
    {
      title: 'Find a Bike',
      description: 'Locate nearby available bikes',
      icon: <LocationOn />,
      link: '/bicycles',
      color: 'primary'
    },
    {
      title: 'Rental History',
      description: 'View your past rides',
      icon: <History />,
      link: '/rentals',
      color: 'secondary'
    },
    {
      title: 'Profile Settings',
      description: 'Update your account',
      icon: <AccountBalanceWallet />,
      link: '/profile',
      color: 'success'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
          Welcome back, {user?.firstName}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's your riding summary and quick actions.
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              sx={{
                height: '100%',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 4
                }
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar
                    sx={{
                      bgcolor: stat.color,
                      width: 48,
                      height: 48,
                      mr: 2
                    }}
                  >
                    {stat.icon}
                  </Avatar>
                  <Box>
                    <Typography variant="h4" component="div" fontWeight="bold">
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.title}
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  label={stat.change}
                  size="small"
                  color="success"
                  sx={{ fontSize: '0.75rem' }}
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Quick Actions */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: 'fit-content' }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  component={RouterLink}
                  to={action.link}
                  variant="outlined"
                  color={action.color}
                  startIcon={action.icon}
                  sx={{
                    justifyContent: 'flex-start',
                    p: 2,
                    textAlign: 'left',
                    '&:hover': {
                      transform: 'translateX(4px)',
                      transition: 'transform 0.2s'
                    }
                  }}
                >
                  <Box>
                    <Typography variant="subtitle2" fontWeight="bold">
                      {action.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {action.description}
                    </Typography>
                  </Box>
                </Button>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" fontWeight="bold">
                Recent Activity
              </Typography>
              <Button
                component={RouterLink}
                to="/rentals"
                size="small"
                endIcon={<History />}
              >
                View All
              </Button>
            </Box>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {recentActivity.map((activity) => (
                <Box
                  key={activity.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    p: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    '&:hover': {
                      bgcolor: 'action.hover'
                    }
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: activity.type === 'rental' ? 'primary.main' : 'success.main',
                      width: 40,
                      height: 40,
                      mr: 2
                    }}
                  >
                    {activity.type === 'rental' ? <DirectionsBike /> : <AccountBalanceWallet />}
                  </Avatar>
                  
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body2" fontWeight="medium">
                      {activity.description}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
                      {activity.duration && (
                        <Chip
                          icon={<Timer />}
                          label={activity.duration}
                          size="small"
                          variant="outlined"
                        />
                      )}
                      {activity.cost && (
                        <Chip
                          label={activity.cost}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      )}
                      <Typography variant="caption" color="text.secondary">
                        {activity.date}
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Chip
                    label={activity.status}
                    size="small"
                    color={activity.status === 'completed' ? 'success' : 'primary'}
                  />
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Member Progress */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Member Since {new Date(user?.memberSince || Date.now()).toLocaleDateString()}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Progress to next milestone
          </Typography>
          <Box sx={{ flexGrow: 1 }}>
            <LinearProgress
              variant="determinate"
              value={((user?.totalRentals || 0) / 10) * 100}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>
          <Typography variant="body2" color="text.secondary">
            {user?.totalRentals || 0}/10 rides
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          Complete 10 rides to unlock premium member benefits!
        </Typography>
      </Paper>
    </Container>
  );
};

export default DashboardPage;
