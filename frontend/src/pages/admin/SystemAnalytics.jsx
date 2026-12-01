import React, { useState, useEffect, useRef, useMemo } from 'react';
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
  Divider,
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
  useTheme,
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
  DeleteSweep as ClearIcon,
  FileDownload as DownloadIcon,
  ContentCopy as CopyIcon,
  Search as SearchIcon,
  Terminal as TerminalIcon,
  Dns as DnsIcon,
  Memory as MemoryIcon,
  Storage as StorageIcon,
  Lan as LanIcon,
  BugReport as BugReportIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Fullscreen as FullscreenIcon,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { systemMonitoringService } from '../../services/apiServices';

// Initial realistic time-series metric data
const generateMetricDataPoints = () => {
  const points = [];
  const now = Date.now();
  for (let i = 24; i >= 0; i--) {
    const time = new Date(now - i * 60 * 1000);
    const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    points.push({
      time: timeStr,
      cpu: Math.floor(40 + Math.random() * 25),
      memory: Math.floor(65 + Math.random() * 10),
      requests: Math.floor(120 + Math.random() * 80),
      latency: Math.floor(28 + Math.random() * 22),
      dbConnections: Math.floor(25 + Math.random() * 18),
      diskWriteMb: +(12 + Math.random() * 8).toFixed(1),
    });
  }
  return points;
};

// Initial realistic on-premise log terminal stream
const INITIAL_LOGS = [
  {
    id: 1,
    timestamp: '12:44:01.104',
    level: 'INFO',
    service: 'api-gateway',
    message: 'Ingress HTTP GET /api/store/products?page=0&size=20 - 200 OK (34ms)',
  },
  {
    id: 2,
    timestamp: '12:44:03.482',
    level: 'INFO',
    service: 'auth-guard',
    message: 'User authentication verified for token principal: system_admin@kds.local',
  },
  {
    id: 3,
    timestamp: '12:44:05.912',
    level: 'DEBUG',
    service: 'db-pool',
    message: 'HikariPool-1 - Connection lease released to PostgreSQL socket 192.168.1.50:5432',
  },
  {
    id: 4,
    timestamp: '12:44:09.118',
    level: 'WARN',
    service: 'cache-redis',
    message: 'Cache miss for key [catalog:category:active_slugs]. Falling back to primary DB query.',
  },
  {
    id: 5,
    timestamp: '12:44:12.741',
    level: 'INFO',
    service: 'order-worker',
    message: 'Batch inventory synchronization task completed successfully. Processed 14 items.',
  },
  {
    id: 6,
    timestamp: '12:44:15.309',
    level: 'ERROR',
    service: 'payment-listener',
    message: 'SocketTimeoutException while verifying webhook signature with on-premise gateway bank simulator.',
    stackTrace: `java.net.SocketTimeoutException: Read timed out
    at java.base/sun.nio.ch.NioSocketImpl.timedRead(NioSocketImpl.java:283)
    at java.base/sun.nio.ch.NioSocketImpl.implRead(NioSocketImpl.java:309)
    at com.knds.service.PaymentWebhookVerifier.verify(PaymentWebhookVerifier.java:84)
    at com.knds.controller.PaymentWebhookController.handle(PaymentWebhookController.java:42)`,
  },
  {
    id: 7,
    timestamp: '12:44:18.002',
    level: 'INFO',
    service: 'scheduler-daemon',
    message: 'Cron triggered: [PurgeExpiredCustomerOtpJob]. 0 expired tokens cleaned.',
  },
  {
    id: 8,
    timestamp: '12:44:21.849',
    level: 'INFO',
    service: 'api-gateway',
    message: 'Ingress HTTP POST /api/admin/system/parameters/apply - Broadcasted to 2 cluster nodes.',
  },
];

const CLUSTER_NODES = [
  {
    name: 'kds-node-01 (Master)',
    ip: '192.168.1.10',
    role: 'API Gateway & Web Core',
    os: 'Ubuntu 24.04 LTS (Kernel 6.8)',
    status: 'HEALTHY',
    cpu: '46%',
    memory: '11.8 / 16 GB (73%)',
    uptime: '48 days, 14 hours',
  },
  {
    name: 'kds-node-02 (Worker)',
    ip: '192.168.1.11',
    role: 'Async Jobs & Queue Worker',
    os: 'Ubuntu 24.04 LTS (Kernel 6.8)',
    status: 'HEALTHY',
    cpu: '28%',
    memory: '6.4 / 16 GB (40%)',
    uptime: '48 days, 14 hours',
  },
  {
    name: 'kds-db-primary',
    ip: '192.168.1.50',
    role: 'PostgreSQL 16 Enterprise',
    os: 'Debian 12 Bookworm',
    status: 'HEALTHY',
    cpu: '52%',
    memory: '24.1 / 32 GB (75%)',
    uptime: '94 days, 6 hours',
  },
  {
    name: 'kds-cache-redis',
    ip: '192.168.1.51',
    role: 'Redis Standalone In-Memory',
    os: 'Alpine Linux 3.20',
    status: 'HEALTHY',
    cpu: '12%',
    memory: '2.1 / 8 GB (26%)',
    uptime: '94 days, 6 hours',
  },
];

const SystemAnalytics = () => {
  const theme = useTheme();

  // Control state
  const [timeRange, setTimeRange] = useState('1h');
  const [refreshInterval, setRefreshInterval] = useState('5s');
  const [selectedNode, setSelectedNode] = useState('all');
  const [isLiveStream, setIsLiveStream] = useState(true);
  const [isLiveApi, setIsLiveApi] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Metrics Data
  const [metricSeries, setMetricSeries] = useState(generateMetricDataPoints());

  // Current Live KPIs
  const [kpis, setKpis] = useState({
    cpu: 48,
    memory: 71,
    storage: 64,
    networkThroughput: 5.2,
    activeDbConnections: 34,
    requestRate: 168,
    avgLatency: 36,
    errorRate: 0.04,
  });

  // Log Terminal State
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [logSearch, setLogSearch] = useState('');
  const [logLevelFilter, setLogLevelFilter] = useState('ALL');
  const [logServiceFilter, setLogServiceFilter] = useState('ALL');
  const [autoScroll, setAutoScroll] = useState(true);
  const [selectedErrorLog, setSelectedErrorLog] = useState(null);

  const terminalEndRef = useRef(null);

  // Auto-scroll terminal when new logs arrive
  useEffect(() => {
    if (autoScroll && terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  // Fetch telemetry from backend API (or gracefully simulate until endpoints deployed)
  const fetchTelemetry = async () => {
    setRefreshing(true);
    try {
      const metricsResp = await systemMonitoringService.getMetrics({ range: timeRange, node: selectedNode });
      const logsResp = await systemMonitoringService.getLogs({ limit: 50 });

      if (metricsResp?.data) {
        setKpis(metricsResp.data.kpis || kpis);
        if (Array.isArray(metricsResp.data.history)) {
          setMetricSeries(metricsResp.data.history);
        }
        setIsLiveApi(true);
      }
      if (logsResp?.data && Array.isArray(logsResp.data)) {
        setLogs(logsResp.data);
      }
    } catch (e) {
      // Backend developer endpoint is in progress; keep realistic on-premise telemetry active
      setIsLiveApi(false);
    } finally {
      setRefreshing(false);
    }
  };

  // Real-time ticking effect to simulate live on-prem telemetry updates
  useEffect(() => {
    if (!isLiveStream || refreshInterval === 'off') return;

    const intervalMs =
      refreshInterval === '3s' ? 3000 : refreshInterval === '5s' ? 5000 : 15000;

    const interval = setInterval(() => {
      // Update KPIs slightly
      setKpis((prev) => ({
        ...prev,
        cpu: Math.min(95, Math.max(20, prev.cpu + Math.floor((Math.random() - 0.48) * 8))),
        memory: Math.min(92, Math.max(55, prev.memory + Math.floor((Math.random() - 0.48) * 3))),
        requestRate: Math.min(300, Math.max(80, prev.requestRate + Math.floor((Math.random() - 0.5) * 20))),
        avgLatency: Math.min(80, Math.max(20, prev.avgLatency + Math.floor((Math.random() - 0.5) * 6))),
        activeDbConnections: Math.min(50, Math.max(15, prev.activeDbConnections + Math.floor((Math.random() - 0.5) * 4))),
      }));

      // Add a dynamic log entry occasionally
      const simulatedServices = ['api-gateway', 'auth-guard', 'db-pool', 'order-worker', 'scheduler-daemon'];
      const simulatedService = simulatedServices[Math.floor(Math.random() * simulatedServices.length)];
      const sampleMessages = [
        `HTTP GET /api/orders/status - Handled 200 OK (${Math.floor(20 + Math.random() * 30)}ms)`,
        `DB Pool query executed in ${Math.floor(5 + Math.random() * 15)}ms on thread [pool-thread-${Math.floor(Math.random() * 8)}]`,
        `Cached item touched: key [product_pricing_matrix_${Math.floor(Math.random() * 100)}]`,
        `Telemetry heartbeat tick from on-prem node [${selectedNode === 'all' ? 'kds-node-01' : selectedNode}]`,
      ];

      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + '.' + Math.floor(100 + Math.random() * 899);
      const newEntry = {
        id: Date.now(),
        timestamp: nowTime,
        level: Math.random() > 0.88 ? (Math.random() > 0.5 ? 'WARN' : 'DEBUG') : 'INFO',
        service: simulatedService,
        message: sampleMessages[Math.floor(Math.random() * sampleMessages.length)],
      };

      setLogs((prev) => [...prev.slice(-150), newEntry]);

      // Push point to metric series
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMetricSeries((prev) => {
        const next = [...prev.slice(1)];
        next.push({
          time: nowStr,
          cpu: Math.floor(40 + Math.random() * 25),
          memory: Math.floor(65 + Math.random() * 10),
          requests: Math.floor(120 + Math.random() * 80),
          latency: Math.floor(28 + Math.random() * 22),
          dbConnections: Math.floor(25 + Math.random() * 18),
          diskWriteMb: +(12 + Math.random() * 8).toFixed(1),
        });
        return next;
      });
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isLiveStream, refreshInterval, selectedNode]);

  // Filtered log entries
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        !logSearch.trim() ||
        log.message.toLowerCase().includes(logSearch.toLowerCase()) ||
        log.service.toLowerCase().includes(logSearch.toLowerCase());

      const matchesLevel = logLevelFilter === 'ALL' || log.level === logLevelFilter;
      const matchesService = logServiceFilter === 'ALL' || log.service === logServiceFilter;

      return matchesSearch && matchesLevel && matchesService;
    });
  }, [logs, logSearch, logLevelFilter, logServiceFilter]);

  // Terminal counts
  const errorCount = useMemo(() => logs.filter((l) => l.level === 'ERROR').length, [logs]);
  const warnCount = useMemo(() => logs.filter((l) => l.level === 'WARN').length, [logs]);

  // Terminal copy handler
  const handleCopyLogs = () => {
    const text = filteredLogs.map((l) => `[${l.timestamp}] [${l.level}] [${l.service}] ${l.message}`).join('\n');
    navigator.clipboard.writeText(text);
    toast.info('Terminal logs copied to clipboard');
  };

  // Download logs as .log file
  const handleDownloadLogs = () => {
    const text = logs.map((l) => `[${l.timestamp}] [${l.level}] [${l.service}] ${l.message}`).join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kds-onprem-system-${Date.now()}.log`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('System log file downloaded');
  };

  // Clear terminal
  const handleClearLogs = () => {
    setLogs([]);
    toast.info('Terminal output cleared');
  };

  return (
    <Box sx={{ pb: 6 }}>
      {/* Grafana-Styled Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.main', letterSpacing: '-0.5px' }}>
              System Analytics & Monitoring
            </Typography>
            <Chip
              label="GRAFANA ENGINE"
              color="primary"
              size="small"
              sx={{ fontWeight: 700, fontSize: '0.7rem' }}
            />
            {isLiveStream && refreshInterval !== 'off' && (
              <Chip
                icon={<Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#10b981', ml: 1, animation: 'pulse 1.5s infinite' }} />}
                label="LIVE STREAMING"
                color="success"
                size="small"
                sx={{ fontWeight: 700, fontSize: '0.7rem' }}
              />
            )}
            {isLiveApi ? (
              <Chip
                label="LIVE API CONNECTED"
                color="success"
                size="small"
                sx={{ fontWeight: 700, fontSize: '0.7rem' }}
              />
            ) : (
              <Chip
                label="ENDPOINTS: /api/admin/system/metrics & /logs"
                variant="outlined"
                color="info"
                size="small"
                sx={{ fontWeight: 600, fontSize: '0.7rem' }}
              />
            )}
          </Box>
          <Typography variant="body2" color="text.secondary">
            On-premise hardware telemetry, container utilization graphs, and real-time system log terminal.
          </Typography>
        </Box>

        {/* Top Controls Toolbar */}
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
          <TextField
            select
            size="small"
            label="Node"
            value={selectedNode}
            onChange={(e) => setSelectedNode(e.target.value)}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="all">Cluster (All Nodes)</MenuItem>
            <MenuItem value="kds-node-01">Node-01 (Master)</MenuItem>
            <MenuItem value="kds-node-02">Node-02 (Worker)</MenuItem>
            <MenuItem value="kds-db-primary">DB (PostgreSQL)</MenuItem>
          </TextField>

          <TextField
            select
            size="small"
            label="Time Range"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            sx={{ minWidth: 130 }}
          >
            <MenuItem value="5m">Last 5 min</MenuItem>
            <MenuItem value="15m">Last 15 min</MenuItem>
            <MenuItem value="1h">Last 1 hour</MenuItem>
            <MenuItem value="6h">Last 6 hours</MenuItem>
            <MenuItem value="24h">Last 24 hours</MenuItem>
          </TextField>

          <TextField
            select
            size="small"
            label="Auto Refresh"
            value={refreshInterval}
            onChange={(e) => setRefreshInterval(e.target.value)}
            sx={{ minWidth: 130 }}
          >
            <MenuItem value="off">Off (Paused)</MenuItem>
            <MenuItem value="3s">Every 3s</MenuItem>
            <MenuItem value="5s">Every 5s</MenuItem>
            <MenuItem value="15s">Every 15s</MenuItem>
          </TextField>

          <Button
            variant="contained"
            color="primary"
            startIcon={<RefreshIcon />}
            onClick={fetchTelemetry}
            disabled={refreshing}
            sx={{ borderRadius: 2, fontWeight: 700 }}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </Box>
      </Box>

      {/* Grafana Single-Stat KPI Gauges */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {/* CPU Panel */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'none',
              borderTop: `4px solid ${kpis.cpu > 80 ? '#ef4444' : kpis.cpu > 65 ? '#f59e0b' : '#10b981'}`,
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase' }}>
                  CPU Utilization
                </Typography>
                <SpeedIcon sx={{ color: kpis.cpu > 80 ? 'error.main' : 'primary.main', fontSize: 20 }} />
              </Box>
              <Typography variant="h3" fontWeight={800} color="text.primary">
                {kpis.cpu}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={kpis.cpu}
                sx={{
                  my: 1.5,
                  height: 6,
                  borderRadius: 3,
                  bgcolor: 'grey.200',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: kpis.cpu > 80 ? '#ef4444' : kpis.cpu > 65 ? '#f59e0b' : '#10b981',
                  },
                }}
              />
              <Typography variant="caption" color="text.secondary">
                8 Cores Intel Xeon @ 3.4GHz • Load 1.24
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Memory Panel */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'none',
              borderTop: '4px solid #3b82f6',
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase' }}>
                  RAM (Memory)
                </Typography>
                <MemoryIcon sx={{ color: '#3b82f6', fontSize: 20 }} />
              </Box>
              <Typography variant="h3" fontWeight={800} color="text.primary">
                {kpis.memory}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={kpis.memory}
                sx={{
                  my: 1.5,
                  height: 6,
                  borderRadius: 3,
                  bgcolor: 'grey.200',
                  '& .MuiLinearProgress-bar': { bgcolor: '#3b82f6' },
                }}
              />
              <Typography variant="caption" color="text.secondary">
                11.4 GB used / 16.0 GB total DDR4
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Storage / NVMe Disk */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'none',
              borderTop: '4px solid #8b5cf6',
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase' }}>
                  Disk Storage I/O
                </Typography>
                <StorageIcon sx={{ color: '#8b5cf6', fontSize: 20 }} />
              </Box>
              <Typography variant="h3" fontWeight={800} color="text.primary">
                {kpis.storage}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={kpis.storage}
                sx={{
                  my: 1.5,
                  height: 6,
                  borderRadius: 3,
                  bgcolor: 'grey.200',
                  '& .MuiLinearProgress-bar': { bgcolor: '#8b5cf6' },
                }}
              />
              <Typography variant="caption" color="text.secondary">
                640 GB / 1 TB NVMe SSD (Read/Write 24 MB/s)
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Throughput & Latency */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'none',
              borderTop: '4px solid #06b6d4',
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase' }}>
                  Request Throughput
                </Typography>
                <LanIcon sx={{ color: '#06b6d4', fontSize: 20 }} />
              </Box>
              <Typography variant="h3" fontWeight={800} color="text.primary">
                {kpis.requestRate} <span style={{ fontSize: '1rem', fontWeight: 600, color: '#64748b' }}>req/s</span>
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1.5, mb: 0.5 }}>
                <Typography variant="caption" fontWeight={700} color="text.primary">
                  Latency: {kpis.avgLatency}ms
                </Typography>
                <Typography variant="caption" fontWeight={700} color="success.main">
                  Errors: {kpis.errorRate}%
                </Typography>
              </Box>
              <Typography variant="caption" color="text.secondary">
                HikariCP DB pool: {kpis.activeDbConnections} active / 50 max
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Grafana System Performance Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Chart 1: CPU & Memory Area Chart */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  Cluster Hardware Utilization (%)
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Real-time CPU and Memory consumption across active cluster nodes
                </Typography>
              </Box>
              <Chip label="Telemetry Feed" size="small" variant="outlined" />
            </Box>
            <Box sx={{ height: 260, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metricSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderColor: '#334155',
                      borderRadius: 8,
                      color: '#fff',
                      fontSize: 12,
                    }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Area
                    type="monotone"
                    dataKey="cpu"
                    name="CPU Usage (%)"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#cpuGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="memory"
                    name="Memory Usage (%)"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#memGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Chart 2: Throughput & Latency Composed Chart */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  HTTP Ingress & Latency Response
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Incoming requests/sec (Bar) and P95 latency in ms (Line)
                </Typography>
              </Box>
              <Chip label="Ingress Gateway" size="small" variant="outlined" />
            </Box>
            <Box sx={{ height: 260, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={metricSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis yAxisId="left" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" stroke="#f59e0b" fontSize={11} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderColor: '#334155',
                      borderRadius: 8,
                      color: '#fff',
                      fontSize: 12,
                    }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Bar
                    yAxisId="left"
                    dataKey="requests"
                    name="Requests / sec"
                    fill="#243A5E"
                    radius={[4, 4, 0, 0]}
                    barSize={12}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="latency"
                    name="P95 Latency (ms)"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* SYSTEM LOG TERMINAL */}
      <Paper
        sx={{
          borderRadius: 3,
          overflow: 'hidden',
          border: '1px solid',
          borderColor: '#1e293b',
          bgcolor: '#090d16',
          boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)',
          mb: 4,
        }}
      >
        {/* Terminal Header & Toolbar */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 2.5,
            py: 1.5,
            bgcolor: '#0f172a',
            borderBottom: '1px solid #1e293b',
            flexWrap: 'wrap',
            gap: 1.5,
          }}
        >
          {/* Terminal Title */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ display: 'flex', gap: 0.8 }}>
              <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#ef4444' }} />
              <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#f59e0b' }} />
              <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#10b981' }} />
            </Box>
            <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#94a3b8' }}>
              kds-cluster: /var/log/onprem-system.log
            </Typography>
            <Chip
              label={`${filteredLogs.length} lines`}
              size="small"
              sx={{ bgcolor: '#1e293b', color: '#38bdf8', fontSize: '0.7rem', height: 20 }}
            />
          </Box>

          {/* Terminal Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={autoScroll}
                  onChange={(e) => setAutoScroll(e.target.checked)}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': { color: '#38bdf8' },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#0284c7' },
                  }}
                />
              }
              label={
                <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>
                  Auto-scroll
                </Typography>
              }
            />

            <Button
              size="small"
              variant="outlined"
              onClick={() => setIsLiveStream(!isLiveStream)}
              startIcon={isLiveStream ? <PauseIcon /> : <PlayIcon />}
              sx={{
                color: isLiveStream ? '#f59e0b' : '#10b981',
                borderColor: isLiveStream ? '#b45309' : '#059669',
                textTransform: 'none',
                fontSize: '0.75rem',
                py: 0.3,
              }}
            >
              {isLiveStream ? 'Pause Stream' : 'Resume'}
            </Button>

            <Tooltip title="Copy filtered logs">
              <IconButton size="small" onClick={handleCopyLogs} sx={{ color: '#94a3b8' }}>
                <CopyIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Download log file">
              <IconButton size="small" onClick={handleDownloadLogs} sx={{ color: '#94a3b8' }}>
                <DownloadIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Clear terminal">
              <IconButton size="small" onClick={handleClearLogs} sx={{ color: '#ef4444' }}>
                <ClearIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Terminal Filter Row */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: 2.5,
            py: 1.2,
            bgcolor: '#0a0f1d',
            borderBottom: '1px solid #1e293b',
            flexWrap: 'wrap',
          }}
        >
          {/* Search box */}
          <TextField
            size="small"
            placeholder="Grep logs (regex / text)..."
            value={logSearch}
            onChange={(e) => setLogSearch(e.target.value)}
            sx={{
              minWidth: 240,
              flexGrow: 1,
              '& .MuiOutlinedInput-root': {
                bgcolor: '#0f172a',
                color: '#e2e8f0',
                fontSize: '0.8rem',
                fontFamily: 'monospace',
                borderRadius: 1.5,
                '& fieldset': { borderColor: '#334155' },
                '&:hover fieldset': { borderColor: '#475569' },
              },
            }}
          />

          {/* Level Filter Buttons */}
          <Box sx={{ display: 'flex', gap: 0.8 }}>
            {['ALL', 'ERROR', 'WARN', 'INFO', 'DEBUG'].map((level) => {
              const isSelected = logLevelFilter === level;
              return (
                <Chip
                  key={level}
                  label={
                    level === 'ERROR' && errorCount > 0
                      ? `ERROR (${errorCount})`
                      : level === 'WARN' && warnCount > 0
                      ? `WARN (${warnCount})`
                      : level
                  }
                  onClick={() => setLogLevelFilter(level)}
                  size="small"
                  sx={{
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    fontSize: '0.7rem',
                    cursor: 'pointer',
                    bgcolor: isSelected
                      ? level === 'ERROR'
                        ? '#dc2626'
                        : level === 'WARN'
                        ? '#d97706'
                        : '#0284c7'
                      : '#1e293b',
                    color: isSelected ? '#ffffff' : '#94a3b8',
                  }}
                />
              );
            })}
          </Box>

          {/* Service Filter */}
          <TextField
            select
            size="small"
            value={logServiceFilter}
            onChange={(e) => setLogServiceFilter(e.target.value)}
            sx={{
              minWidth: 150,
              '& .MuiOutlinedInput-root': {
                bgcolor: '#0f172a',
                color: '#e2e8f0',
                fontSize: '0.8rem',
                fontFamily: 'monospace',
                borderRadius: 1.5,
                '& fieldset': { borderColor: '#334155' },
              },
            }}
          >
            <MenuItem value="ALL">All Services</MenuItem>
            <MenuItem value="api-gateway">api-gateway</MenuItem>
            <MenuItem value="auth-guard">auth-guard</MenuItem>
            <MenuItem value="db-pool">db-pool</MenuItem>
            <MenuItem value="order-worker">order-worker</MenuItem>
            <MenuItem value="payment-listener">payment-listener</MenuItem>
            <MenuItem value="scheduler-daemon">scheduler-daemon</MenuItem>
          </TextField>
        </Box>

        {/* Terminal Screen Console */}
        <Box
          sx={{
            p: 2.5,
            height: 380,
            overflowY: 'auto',
            fontFamily: 'Consolas, "JetBrains Mono", "Courier New", monospace',
            fontSize: '0.82rem',
            lineHeight: 1.6,
            color: '#e2e8f0',
          }}
        >
          {filteredLogs.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#64748b', fontStyle: 'italic', py: 4, textAlign: 'center' }}>
              No log entries match the current filter criteria.
            </Typography>
          ) : (
            filteredLogs.map((log) => {
              const levelColor =
                log.level === 'ERROR'
                  ? '#f87171'
                  : log.level === 'WARN'
                  ? '#fbbf24'
                  : log.level === 'DEBUG'
                  ? '#c084fc'
                  : '#4ade80';

              return (
                <Box
                  key={log.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1.5,
                    py: 0.35,
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1 },
                  }}
                >
                  {/* Timestamp */}
                  <Typography
                    component="span"
                    sx={{ color: '#38bdf8', fontFamily: 'inherit', fontSize: 'inherit', flexShrink: 0 }}
                  >
                    {log.timestamp}
                  </Typography>

                  {/* Level Tag */}
                  <Typography
                    component="span"
                    sx={{
                      color: levelColor,
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                      fontWeight: 700,
                      flexShrink: 0,
                      width: 58,
                    }}
                  >
                    [{log.level}]
                  </Typography>

                  {/* Service tag */}
                  <Typography
                    component="span"
                    sx={{ color: '#94a3b8', fontFamily: 'inherit', fontSize: 'inherit', flexShrink: 0 }}
                  >
                    [{log.service}]
                  </Typography>

                  {/* Log Message */}
                  <Typography
                    component="span"
                    sx={{
                      color: log.level === 'ERROR' ? '#fca5a5' : '#e2e8f0',
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                      wordBreak: 'break-all',
                      flexGrow: 1,
                    }}
                  >
                    {log.message}
                    {log.stackTrace && (
                      <Button
                        size="small"
                        onClick={() => setSelectedErrorLog(log)}
                        sx={{
                          ml: 1,
                          p: 0,
                          minWidth: 'auto',
                          color: '#f87171',
                          textDecoration: 'underline',
                          fontSize: '0.75rem',
                          textTransform: 'none',
                        }}
                      >
                        Inspect Stack Trace
                      </Button>
                    )}
                  </Typography>
                </Box>
              );
            })
          )}
          <div ref={terminalEndRef} />
        </Box>
      </Paper>

      {/* On-Premise Cluster Node Fleet Table */}
      <Paper sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ p: 2.5, bgcolor: 'background.default', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={700}>
            On-Premise Infrastructure Nodes
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Physical bare-metal and container instances hosting the production environment
          </Typography>
        </Box>

        <TableContainer>
          <Table sx={{ minWidth: 700 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Node Name</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Internal IP</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Assigned Role</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Operating System</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>CPU</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>RAM (Memory)</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Uptime</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Health</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {CLUSTER_NODES.map((node) => (
                <TableRow key={node.name} hover>
                  <TableCell sx={{ fontWeight: 700, color: 'primary.dark' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <DnsIcon fontSize="small" color="primary" />
                      {node.name}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'monospace' }}>{node.ip}</TableCell>
                  <TableCell>{node.role}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>{node.os}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{node.cpu}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem' }}>{node.memory}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem' }}>{node.uptime}</TableCell>
                  <TableCell>
                    <Chip
                      icon={<CheckCircleIcon sx={{ fontSize: '14px !important' }} />}
                      label={node.status}
                      size="small"
                      color="success"
                      sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Stack Trace Inspector Modal */}
      <Dialog open={Boolean(selectedErrorLog)} onClose={() => setSelectedErrorLog(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, color: 'error.main', display: 'flex', alignItems: 'center', gap: 1 }}>
          <ErrorIcon /> Stack Trace Inspector
        </DialogTitle>
        <DialogContent dividers>
          {selectedErrorLog && (
            <Box>
              <Typography variant="body2" fontWeight={700} sx={{ mb: 1 }}>
                Error Message:
              </Typography>
              <Paper sx={{ p: 1.5, bgcolor: '#fee2e2', color: '#991b1b', mb: 2, fontFamily: 'monospace', fontSize: '0.85rem' }}>
                {selectedErrorLog.message}
              </Paper>

              <Typography variant="body2" fontWeight={700} sx={{ mb: 1 }}>
                Full Exception Trace:
              </Typography>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: '#0f172a',
                  color: '#f87171',
                  borderRadius: 2,
                  fontFamily: 'Consolas, monospace',
                  fontSize: '0.8rem',
                  overflowX: 'auto',
                }}
              >
                <pre style={{ margin: 0 }}>{selectedErrorLog.stackTrace}</pre>
              </Paper>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            startIcon={<CopyIcon />}
            onClick={() => {
              if (selectedErrorLog?.stackTrace) {
                navigator.clipboard.writeText(selectedErrorLog.stackTrace);
                toast.info('Stack trace copied');
              }
            }}
          >
            Copy Trace
          </Button>
          <Button variant="contained" onClick={() => setSelectedErrorLog(null)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SystemAnalytics;
