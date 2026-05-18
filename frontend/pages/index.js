import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Grid,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Alert,
} from '@mui/material';

const notificationTypes = ['All', 'Placement', 'Event', 'Result'];
const limits = [10, 20, 50];

function calculateNotificationScore(notification) {
  const type = String(notification.Type || '').toLowerCase();
  let typeScore = 0;
  if (type === 'placement') typeScore = 30;
  else if (type === 'event') typeScore = 20;
  else if (type === 'result') typeScore = 10;

  const unreadScore = notification.read === 0 || notification.read === '0' ? 5 : 0;
  return typeScore + unreadScore;
}

function sortByPriority(notifications) {
  return [...notifications].sort((a, b) => {
    const scoreA = calculateNotificationScore(a);
    const scoreB = calculateNotificationScore(b);
    if (scoreA !== scoreB) return scoreB - scoreA;
    return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
  });
}

export default function Home() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('All');
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [source, setSource] = useState('');

  useEffect(() => {
    async function loadNotifications() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `/api/notifications?limit=${limit}&page=${page}&notification_type=${filter === 'All' ? '' : filter}`
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Unable to load notifications');
        }
        setNotifications(data.notifications || []);
        setSource(data.source || 'unknown');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadNotifications();
  }, [limit, page, filter]);

  const priorityNotifications = useMemo(() => sortByPriority(notifications).slice(0, 5), [notifications]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Campus Notifications Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" gutterBottom>
        Page {page} · showing up to {limit} notifications · source: {source}
      </Typography>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <Typography variant="h6">Control panel</Typography>
            </Grid>
            <Grid item xs={12} md={2}>
              <Select fullWidth value={filter} onChange={(event) => setFilter(event.target.value)}>
                {notificationTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </Grid>
            <Grid item xs={12} md={2}>
              <Select fullWidth value={limit} onChange={(event) => setLimit(event.target.value)}>
                {limits.map((value) => (
                  <MenuItem key={value} value={value}>
                    Top {value}
                  </MenuItem>
                ))}
              </Select>
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                type="number"
                label="Page"
                value={page}
                inputProps={{ min: 1 }}
                onChange={(event) => setPage(Math.max(1, Number(event.target.value) || 1))}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <Button fullWidth variant="contained" onClick={() => setPage(1)}>
                Refresh
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Stack spacing={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Priority Inbox
              </Typography>
              <Grid container spacing={2}>
                {priorityNotifications.length === 0 && (
                  <Grid item xs={12}>
                    <Typography>No notifications available.</Typography>
                  </Grid>
                )}
                {priorityNotifications.map((notification) => (
                  <Grid item xs={12} md={6} key={notification.ID}>
                    <Card variant="outlined">
                      <CardContent>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                          <Chip label={notification.Type} color="primary" size="small" />
                          {notification.read === 0 ? <Chip label="Unread" color="secondary" size="small" /> : null}
                        </Stack>
                        <Typography variant="subtitle1" sx={{ mb: 1 }}>
                          {notification.Message}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {notification.Timestamp}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                All Notifications
              </Typography>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Message</TableCell>
                    <TableCell>Timestamp</TableCell>
                    <TableCell>Read</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {notifications.map((notification) => (
                    <TableRow key={notification.ID}>
                      <TableCell sx={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {notification.ID}
                      </TableCell>
                      <TableCell>{notification.Type}</TableCell>
                      <TableCell>{notification.Message}</TableCell>
                      <TableCell>{notification.Timestamp}</TableCell>
                      <TableCell>{notification.read === 0 ? 'Unread' : 'Read'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Stack>
      )}
    </Container>
  );
}
