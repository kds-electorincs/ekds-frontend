import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  IconButton,
  Chip,
  TextField,
  MenuItem,
  LinearProgress,
  Switch,
  FormControlLabel,
  Tooltip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Link,
} from '@mui/material';
import {
  AreaChart,
  Area,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Speed as SpeedIcon,
  Refresh as RefreshIcon,
  Pause as PauseIcon,
  PlayArrow as PlayIcon,
  Memory as MemoryIcon,
  Storage as StorageIcon,
  Lan as LanIcon,
  Error as ErrorIcon,
  Schedule as ScheduleIcon,
  Thermostat as TempIcon,
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { systemMonitoringService } from '../../services/apiServices';

const formatBytes = (bytes) => {
  if (bytes === null || bytes === undefined) return 'n/a';
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(0)} MB`;
};

const formatUptime = (seconds) => {
  if (seconds === null || seconds === undefined) return 'n/a';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${d}d ${h}h ${m}m`;
};

const SystemAnalytics = () => {
  // Metrics & History
  const [minutes, setMinutes] = useState(60);
  const [metrics, setMetrics] = useState(null);
  const [history, setHistory] = useState([]);
  const [metricsError, setMetricsError] = useState(null);

  // Logs
  const [logs, setLogs] = useState([]);
  const [latestSeq, setLatestSeq] = useState(null);
  const [oldestSeq, setOldestSeq] = useState(null);
  const [logLevel, setLogLevel] = useState('INFO');
  const [logLogger, setLogLogger] = useState('');
  const [logSearch, setLogSearch] = useState('');
  const [logCorrelationId, setLogCorrelationId] = useState('');
  const [logUserId, setLogUserId] = useState('');
  const [liveTail, setLiveTail] = useState(false);
  const [logsLoading, setLogsLoading] = useState(false);
  const [selectedStackLog, setSelectedStackLog] = useState(null);
  const terminalEndRef = useRef(null);

  // Schedules
  const [schedules, setSchedules] = useState([]);
  const [schedulesLoading, setSchedulesLoading] = useState(false);

  const fetchMetricsAndHistory = useCallback(async () => {
    try {
      const [mResp, hResp] = await Promise.all([
        systemMonitoringService.getMetrics(),
        systemMonitoringService.getMetricsHistory(minutes),
      ]);
      setMetrics(mResp?.data || mResp || null);
      const hData = hResp?.data || hResp;
      setHistory(Array.isArray(hData) ? hData : []);
      setMetricsError(null);
    } catch (err) {
      setMetricsError(err?.response?.data?.detail || err.message || 'Failed to load metrics');
    }
  }, [minutes]);

  const fetchLogs = useCallback(
    async ({ afterSeq = null, beforeSeq = null, append = false, prepend = false } = {}) => {
      setLogsLoading(true);
      try {
        const params = { limit: 200 };
        if (logLevel) params.level = logLevel;
        if (logLogger.trim()) params.logger = logLogger.trim();
        if (logSearch.trim()) params.q = logSearch.trim();
        if (logCorrelationId.trim()) params.correlationId = logCorrelationId.trim();
        if (logUserId.trim()) params.userId = logUserId.trim();
        if (afterSeq !== null) params.afterSeq = afterSeq;
        if (beforeSeq !== null) params.beforeSeq = beforeSeq;

        const resp = await systemMonitoringService.getLogs(params);
        const data = resp?.data || resp || {};
        const entries = Array.isArray(data.entries) ? data.entries : [];

        if (append) {
          if (entries.length > 0) {
            setLogs((prev) => [...entries.slice().reverse(), ...prev].slice(0, 1000));
          }
        } else if (prepend) {
          if (entries.length > 0) {
            setLogs((prev) => [...prev, ...entries]);
          }
        } else {
          setLogs(entries);
        }

        if (data.latestSeq !== undefined && data.latestSeq !== null) {
          setLatestSeq((prev) => (prev === null ? data.latestSeq : Math.max(prev, data.latestSeq)));
        }
        if (data.oldestSeq !== undefined && data.oldestSeq !== null) {
          setOldestSeq((prev) => (prev === null ? data.oldestSeq : Math.min(prev, data.oldestSeq)));
        }
      } catch (_) {
        // handled silently on poll
      } finally {
        setLogsLoading(false);
      }
    },
    [logLevel, logLogger, logSearch, logCorrelationId, logUserId]
  );

  const fetchSchedules = useCallback(async () => {
    setSchedulesLoading(true);
    try {
      const resp = await systemMonitoringService.getSchedules();
      const data = resp?.data || resp;
      setSchedules(Array.isArray(data) ? data : []);
    } catch (_) {
      setSchedules([]);
    } finally {
      setSchedulesLoading(false);
    }
  }, []);

  // Initial load + 10s metrics poll
  useEffect(() => {
    fetchMetricsAndHistory();
    const id = setInterval(fetchMetricsAndHistory, 10000);
    return () => clearInterval(id);
  }, [fetchMetricsAndHistory]);

  useEffect(() => {
    fetchLogs();
    fetchSchedules();
  }, []);

  // Live tail 3s poll
  useEffect(() => {
    if (!liveTail) return;
    const id = setInterval(() => {
      if (latestSeq !== null) {
        fetchLogs({ afterSeq: latestSeq, append: true });
      }
    }, 3000);
    return () => clearInterval(id);
  }, [liveTail, latestSeq, fetchLogs]);

  const cpuPct = metrics?.cpuPercent ?? metrics?.cpuUsagePercent ?? null;
  const ramUsed = metrics?.ramUsedBytes ?? metrics?.memoryUsedBytes ?? null;
  const ramTotal = metrics?.ramTotalBytes ?? metrics?.memoryTotalBytes ?? null;
  const ramPct = ramUsed && ramTotal ? Math.round((ramUsed / ramTotal) * 100) : null;
  const heapUsed = metrics?.jvmHeapUsedBytes ?? null;
  const heapMax = metrics?.jvmHeapMaxBytes ?? null;
  const diskTotal = metrics?.diskTotalBytes ?? null;
  const diskUsable = metrics?.diskUsableBytes ?? null;
  const diskUsed = diskTotal !== null && diskUsable !== null ? diskTotal - diskUsable : null;
  const diskPct = diskUsed !== null && diskTotal ? Math.round((diskUsed / diskTotal) * 100) : null;

  const chartData = history.map((s) => ({
    time: s.timestamp ? new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
    cpu: s.cpuPercent ?? s.cpuUsagePercent ?? 0,
    ram: s.ramUsedBytes && s.ramTotalBytes ? Math.round((s.ramUsedBytes / s.ramTotalBytes) * 100) : 0,
    heapMb: s.jvmHeapUsedBytes ? Math.round(s.jvmHeapUsedBytes / (1024 * 1024)) : 0,
    requests: s.requests ?? 0,
    clientErrors: s.clientErrors ?? 0,
    serverErrors: s.serverErrors ?? 0,
    avgLatency: s.avgLatencyMs ?? 0,
  }));

  return (
    <Box sx={{ pb: 6 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.main' }}>
              System Matrix
            </Typography>
            <Chip label="POLLING 10s" color="success" size="small" sx={{ fontWeight: 700 }} />
          </Box>
          <Typography variant="body2" color="text.secondary">
            Live server telemetry, JVM metrics, CloudWatch-style application logs, and scheduled job status.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <TextField
            select
            size="small"
            label="History"
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            sx={{ minWidth: 130 }}
          >
            <MenuItem value={15}>Last 15 min</MenuItem>
            <MenuItem value={60}>Last 1 hour</MenuItem>
          </TextField>
          <Button variant="contained" startIcon={<RefreshIcon />} onClick={fetchMetricsAndHistory}>
            Refresh
          </Button>
        </Box>
      </Box>

      {metricsError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {metricsError}
        </Alert>
      )}

      {/* KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>CPU</Typography>
                <SpeedIcon fontSize="small" color="primary" />
              </Box>
              <Typography variant="h4" fontWeight={800}>
                {cpuPct !== null ? `${cpuPct.toFixed ? cpuPct.toFixed(1) : cpuPct}%` : 'n/a'}
              </Typography>
              {cpuPct !== null && <LinearProgress variant="determinate" value={Math.min(100, cpuPct)} sx={{ my: 1 }} />}
              <Typography variant="caption" color="text.secondary">
                <TempIcon sx={{ fontSize: 13, verticalAlign: 'middle' }} /> Temp:{' '}
                {metrics?.cpuTemperatureCelsius !== null && metrics?.cpuTemperatureCelsius !== undefined
                  ? `${metrics.cpuTemperatureCelsius}°C`
                  : 'n/a'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>RAM & SWAP</Typography>
                <MemoryIcon fontSize="small" color="primary" />
              </Box>
              <Typography variant="h4" fontWeight={800}>
                {ramPct !== null ? `${ramPct}%` : 'n/a'}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {formatBytes(ramUsed)} / {formatBytes(ramTotal)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                JVM Heap: {formatBytes(heapUsed)} / {formatBytes(heapMax)} • Threads: {metrics?.threads ?? 'n/a'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>DISK & UPTIME</Typography>
                <StorageIcon fontSize="small" color="primary" />
              </Box>
              <Typography variant="h4" fontWeight={800}>
                {diskPct !== null ? `${diskPct}%` : 'n/a'}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {formatBytes(diskUsed)} / {formatBytes(diskTotal)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Uptime: {formatUptime(metrics?.uptimeSeconds)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>TRAFFIC (10s)</Typography>
                <LanIcon fontSize="small" color="primary" />
              </Box>
              <Typography variant="h4" fontWeight={800}>
                {metrics?.requests ?? 'n/a'} <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>req</span>
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                4xx: {metrics?.clientErrors ?? 0} • 5xx: {metrics?.serverErrors ?? 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Latency avg: {metrics?.avgLatencyMs ?? 'n/a'}ms • max: {metrics?.maxLatencyMs ?? 'n/a'}ms
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
              CPU % & RAM %
            </Typography>
            <Box sx={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="time" fontSize={11} />
                  <YAxis domain={[0, 100]} fontSize={11} />
                  <RechartsTooltip />
                  <Legend />
                  <Area type="monotone" dataKey="cpu" name="CPU %" stroke="#10b981" fill="#10b98133" />
                  <Area type="monotone" dataKey="ram" name="RAM %" stroke="#3b82f6" fill="#3b82f633" />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
              Requests, 4xx/5xx & Latency (ms)
            </Typography>
            <Box sx={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="time" fontSize={11} />
                  <YAxis yAxisId="left" fontSize={11} />
                  <YAxis yAxisId="right" orientation="right" fontSize={11} />
                  <RechartsTooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="requests" name="Requests" fill="#243A5E" barSize={10} />
                  <Bar yAxisId="left" dataKey="clientErrors" name="4xx" fill="#f59e0b" barSize={10} />
                  <Bar yAxisId="left" dataKey="serverErrors" name="5xx" fill="#ef4444" barSize={10} />
                  <Line yAxisId="right" type="monotone" dataKey="avgLatency" name="Avg Latency (ms)" stroke="#06b6d4" dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* CloudWatch-Style Logs Panel */}
      <Paper sx={{ borderRadius: 3, overflow: 'hidden', bgcolor: '#090d16', color: '#e2e8f0', mb: 4 }}>
        <Box sx={{ p: 2, bgcolor: '#0f172a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ fontFamily: 'monospace' }}>
            Application Logs (in-memory)
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <FormControlLabel
              control={<Switch size="small" checked={liveTail} onChange={(e) => setLiveTail(e.target.checked)} />}
              label={<Typography variant="caption" sx={{ color: '#94a3b8' }}>Live tail (3s)</Typography>}
            />
            <Button
              size="small"
              variant="outlined"
              startIcon={liveTail ? <PauseIcon /> : <PlayIcon />}
              onClick={() => fetchLogs()}
              disabled={logsLoading}
              sx={{ color: '#38bdf8', borderColor: '#334155' }}
            >
              Query
            </Button>
          </Box>
        </Box>

        {/* Log Filters */}
        <Box sx={{ p: 1.5, bgcolor: '#0a0f1d', display: 'flex', gap: 1.5, flexWrap: 'wrap', borderBottom: '1px solid #1e293b' }}>
          <TextField
            select
            size="small"
            value={logLevel}
            onChange={(e) => setLogLevel(e.target.value)}
            sx={{ minWidth: 110, bgcolor: '#0f172a', '& .MuiInputBase-input': { color: '#e2e8f0', fontSize: '0.8rem' } }}
          >
            {['TRACE', 'DEBUG', 'INFO', 'WARN', 'ERROR'].map((lvl) => (
              <MenuItem key={lvl} value={lvl}>{lvl}</MenuItem>
            ))}
          </TextField>
          <TextField
            size="small"
            placeholder="Text (q)..."
            value={logSearch}
            onChange={(e) => setLogSearch(e.target.value)}
            sx={{ flexGrow: 1, minWidth: 180, bgcolor: '#0f172a', '& .MuiInputBase-input': { color: '#e2e8f0', fontSize: '0.8rem' } }}
          />
          <TextField
            size="small"
            placeholder="Logger..."
            value={logLogger}
            onChange={(e) => setLogLogger(e.target.value)}
            sx={{ minWidth: 140, bgcolor: '#0f172a', '& .MuiInputBase-input': { color: '#e2e8f0', fontSize: '0.8rem' } }}
          />
          <TextField
            size="small"
            placeholder="Correlation ID..."
            value={logCorrelationId}
            onChange={(e) => setLogCorrelationId(e.target.value)}
            sx={{ minWidth: 160, bgcolor: '#0f172a', '& .MuiInputBase-input': { color: '#e2e8f0', fontSize: '0.8rem' } }}
          />
          <TextField
            size="small"
            placeholder="User ID..."
            value={logUserId}
            onChange={(e) => setLogUserId(e.target.value)}
            sx={{ minWidth: 100, bgcolor: '#0f172a', '& .MuiInputBase-input': { color: '#e2e8f0', fontSize: '0.8rem' } }}
          />
        </Box>

        {/* Log Entries */}
        <Box sx={{ p: 2, height: 360, overflowY: 'auto', fontFamily: 'monospace', fontSize: '0.8rem' }}>
          {logs.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#64748b', textAlign: 'center', py: 4 }}>
              No log entries found.
            </Typography>
          ) : (
            logs.map((log, idx) => {
              const color =
                log.level === 'ERROR' ? '#f87171' : log.level === 'WARN' ? '#fbbf24' : log.level === 'DEBUG' ? '#c084fc' : '#4ade80';
              return (
                <Box key={log.seq ?? idx} sx={{ py: 0.4, display: 'flex', gap: 1, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <span style={{ color: '#38bdf8' }}>{log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : ''}</span>
                  <span style={{ color, fontWeight: 700 }}>[{log.level}]</span>
                  <span style={{ color: '#94a3b8' }}>[{log.logger}]</span>
                  {log.correlationId && (
                    <Chip
                      label={log.correlationId}
                      size="small"
                      onClick={() => setLogCorrelationId(log.correlationId)}
                      sx={{ height: 18, fontSize: '0.68rem', bgcolor: '#1e293b', color: '#38bdf8', cursor: 'pointer' }}
                    />
                  )}
                  <span style={{ color: log.level === 'ERROR' ? '#fca5a5' : '#e2e8f0', wordBreak: 'break-word' }}>
                    {log.message}
                  </span>
                  {log.stackTrace && (
                    <Button
                      size="small"
                      onClick={() => setSelectedStackLog(log)}
                      sx={{ p: 0, minWidth: 'auto', color: '#f87171', fontSize: '0.72rem', textDecoration: 'underline' }}
                    >
                      Stack Trace
                    </Button>
                  )}
                </Box>
              );
            })
          )}
          <div ref={terminalEndRef} />
        </Box>

        {oldestSeq !== null && (
          <Box sx={{ p: 1, bgcolor: '#0f172a', textAlign: 'center', borderTop: '1px solid #1e293b' }}>
            <Button
              size="small"
              onClick={() => fetchLogs({ beforeSeq: oldestSeq, prepend: true })}
              disabled={logsLoading}
              sx={{ color: '#94a3b8' }}
            >
              Load older logs
            </Button>
          </Box>
        )}
      </Paper>

      {/* Scheduled Jobs Table */}
      <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <Box sx={{ p: 2, bgcolor: 'background.default', borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ScheduleIcon color="primary" />
            <Typography variant="h6" fontWeight={700}>
              Scheduled Jobs
            </Typography>
          </Box>
          <Button size="small" startIcon={<RefreshIcon />} onClick={fetchSchedules} disabled={schedulesLoading}>
            Refresh
          </Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Type / Schedule</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Enabled</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Last Run</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Next Run</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Config Keys</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Last Error</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {schedulesLoading ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              ) : schedules.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      No scheduled jobs reported.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                schedules.map((job) => (
                  <TableRow key={job.name} hover>
                    <TableCell sx={{ fontWeight: 700 }}>{job.name}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>
                      {job.type}: {job.schedule} {job.zone ? `(${job.zone})` : ''}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={job.enabled ? 'Enabled' : 'Disabled'}
                        color={job.enabled ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.75rem' }}>
                      {job.lastFinishedAt ? new Date(job.lastFinishedAt).toLocaleString() : '—'}
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.75rem' }}>
                      {job.nextRunAt ? new Date(job.nextRunAt).toLocaleString() : '—'}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {(job.keys || []).map((k) => (
                          <Link
                            key={k}
                            component={RouterLink}
                            to={`/admin/system-parameters?key=${encodeURIComponent(k)}`}
                            sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
                          >
                            {k}
                          </Link>
                        ))}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: 'error.main', fontSize: '0.75rem', maxWidth: 220 }}>
                      {job.lastError || '—'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Stack Trace Modal */}
      <Dialog open={Boolean(selectedStackLog)} onClose={() => setSelectedStackLog(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, color: 'error.main', display: 'flex', alignItems: 'center', gap: 1 }}>
          <ErrorIcon /> Stack Trace
        </DialogTitle>
        <DialogContent dividers>
          {selectedStackLog && (
            <Paper sx={{ p: 2, bgcolor: '#0f172a', color: '#f87171', fontFamily: 'monospace', fontSize: '0.8rem', overflowX: 'auto' }}>
              <pre style={{ margin: 0 }}>{selectedStackLog.stackTrace}</pre>
            </Paper>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => setSelectedStackLog(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SystemAnalytics;
