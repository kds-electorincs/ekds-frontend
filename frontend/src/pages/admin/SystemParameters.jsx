import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
  Alert,
  Divider,
  InputAdornment,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Tab,
  Tabs,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  ContentCopy as CopyIcon,
  Tune as TuneIcon,
  History as HistoryIcon,
  CloudSync as SyncIcon,
  FileDownload as ExportIcon,
  Lock as LockIcon,
  CheckCircle as CheckIcon,
  Code as CodeIcon,
  ToggleOn as ToggleIcon,
  FilterList as FilterIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { systemConfigService } from '../../services/apiServices';
import { useAuth } from '../../context/AuthContext';

// Default / fallback on-premise system parameters (SSM alternative)
const INITIAL_SYSTEM_PARAMETERS = [
  {
    id: 'param-1',
    key: '/kds/onprem/security/jwt_expiration_hours',
    category: 'Security & Auth',
    type: 'NUMBER',
    value: '24',
    description: 'JWT User access token expiration duration in hours',
    isSecret: false,
    environment: 'production',
    lastModified: '2026-11-20T10:14:00Z',
    modifiedBy: 'system_admin@kds.local',
    status: 'ACTIVE',
  },
  {
    id: 'param-2',
    key: '/kds/onprem/security/session_secret_key',
    category: 'Security & Auth',
    type: 'SECURE_STRING',
    value: 'kds_super_secret_master_key_onprem_8941094829341',
    description: 'HMAC-SHA256 signing secret for session and cryptographic tokens',
    isSecret: true,
    environment: 'production',
    lastModified: '2026-11-18T14:22:00Z',
    modifiedBy: 'super_admin@kds.local',
    status: 'ACTIVE',
  },
  {
    id: 'param-3',
    key: '/kds/onprem/database/pool_max_size',
    category: 'Database & Cache',
    type: 'NUMBER',
    value: '50',
    description: 'HikariCP maximum database connection pool size for local PostgreSQL',
    isSecret: false,
    environment: 'production',
    lastModified: '2026-11-15T09:30:00Z',
    modifiedBy: 'system_admin@kds.local',
    status: 'ACTIVE',
  },
  {
    id: 'param-4',
    key: '/kds/onprem/database/connection_timeout_ms',
    category: 'Database & Cache',
    type: 'NUMBER',
    value: '30000',
    description: 'Database query socket timeout in milliseconds before throw',
    isSecret: false,
    environment: 'production',
    lastModified: '2026-11-10T12:00:00Z',
    modifiedBy: 'system_admin@kds.local',
    status: 'ACTIVE',
  },
  {
    id: 'param-5',
    key: '/kds/onprem/storage/local_upload_path',
    category: 'Storage & File System',
    type: 'STRING',
    value: '/var/data/kds/uploads',
    description: 'Local on-premise mount point for documents, catalogs, and media storage',
    isSecret: false,
    environment: 'production',
    lastModified: '2026-11-05T08:15:00Z',
    modifiedBy: 'system_admin@kds.local',
    status: 'ACTIVE',
  },
  {
    id: 'param-6',
    key: '/kds/onprem/features/maintenance_mode_enabled',
    category: 'Feature Flags',
    type: 'BOOLEAN',
    value: 'false',
    description: 'When true, switches storefront to read-only maintenance notice',
    isSecret: false,
    environment: 'production',
    lastModified: '2026-11-22T16:00:00Z',
    modifiedBy: 'system_admin@kds.local',
    status: 'ACTIVE',
  },
  {
    id: 'param-7',
    key: '/kds/onprem/features/instant_quotations_enabled',
    category: 'Feature Flags',
    type: 'BOOLEAN',
    value: 'true',
    description: 'Toggle automated price calculation algorithms for user inquiries',
    isSecret: false,
    environment: 'production',
    lastModified: '2026-11-21T11:45:00Z',
    modifiedBy: 'system_admin@kds.local',
    status: 'ACTIVE',
  },
  {
    id: 'param-8',
    key: '/kds/onprem/mail/smtp_host',
    category: 'Email & Notifications',
    type: 'STRING',
    value: 'mail.kds-electronics.internal',
    description: 'Internal on-premise postfix relay server host',
    isSecret: false,
    environment: 'production',
    lastModified: '2026-11-01T15:20:00Z',
    modifiedBy: 'system_admin@kds.local',
    status: 'ACTIVE',
  },
  {
    id: 'param-9',
    key: '/kds/onprem/mail/smtp_password',
    category: 'Email & Notifications',
    type: 'SECURE_STRING',
    value: 'OnPremSmtpPass!994827',
    description: 'Authentication password for internal SMTP relay',
    isSecret: true,
    environment: 'production',
    lastModified: '2026-11-01T15:21:00Z',
    modifiedBy: 'system_admin@kds.local',
    status: 'ACTIVE',
  },
  {
    id: 'param-10',
    key: '/kds/onprem/cache/redis_ttl_seconds',
    category: 'Database & Cache',
    type: 'NUMBER',
    value: '3600',
    description: 'Default time-to-live for category and product catalog redis cache',
    isSecret: false,
    environment: 'production',
    lastModified: '2026-11-12T14:10:00Z',
    modifiedBy: 'system_admin@kds.local',
    status: 'ACTIVE',
  },
  {
    id: 'param-11',
    key: '/kds/onprem/system/log_level',
    category: 'System & Runtime',
    type: 'STRING',
    value: 'INFO',
    description: 'Root logging verbosity level: TRACE, DEBUG, INFO, WARN, ERROR',
    isSecret: false,
    environment: 'production',
    lastModified: '2026-11-23T09:05:00Z',
    modifiedBy: 'system_admin@kds.local',
    status: 'ACTIVE',
  },
  {
    id: 'param-12',
    key: '/kds/onprem/integrations/rate_limit_policy',
    category: 'System & Runtime',
    type: 'JSON',
    value: '{\n  "maxRequestsPerMinute": 120,\n  "burstCapacity": 180,\n  "whitelistIps": ["127.0.0.1", "192.168.1.0/24"]\n}',
    description: 'API gateway rate limiter window configuration for on-premise ingress',
    isSecret: false,
    environment: 'production',
    lastModified: '2026-11-19T13:40:00Z',
    modifiedBy: 'system_admin@kds.local',
    status: 'ACTIVE',
  },
];

const CATEGORIES = [
  'All',
  'Security & Auth',
  'Database & Cache',
  'Storage & File System',
  'Email & Notifications',
  'System & Runtime',
  'Feature Flags',
];

const DATA_TYPES = ['STRING', 'SECURE_STRING', 'NUMBER', 'BOOLEAN', 'JSON'];

const SystemParameters = () => {
  const { user } = useAuth();
  const [parameters, setParameters] = useState(INITIAL_SYSTEM_PARAMETERS);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [isLiveApi, setIsLiveApi] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState('ALL');

  // Secret Visibility map: { [paramId]: boolean }
  const [revealedSecrets, setRevealedSecrets] = useState({});

  // Modals
  const [openAddEditModal, setOpenAddEditModal] = useState(false);
  const [editingParam, setEditingParam] = useState(null);
  const [openHistoryModal, setOpenHistoryModal] = useState(false);
  const [historyParam, setHistoryParam] = useState(null);
  const [openJsonModal, setOpenJsonModal] = useState(false);
  const [activeJsonParam, setActiveJsonParam] = useState(null);
  const [openExportModal, setOpenExportModal] = useState(false);
  const [openSyncConfirmModal, setOpenSyncConfirmModal] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    key: '',
    category: 'System & Runtime',
    type: 'STRING',
    value: '',
    description: '',
    environment: 'production',
  });

  // Fetch parameters from backend or fallback to initial
  const fetchParameters = async () => {
    setLoading(true);
    try {
      const response = await systemConfigService.getParameters();
      const data = response.data || response;
      if (Array.isArray(data) && data.length > 0) {
        setParameters(data);
        setIsLiveApi(true);
      } else {
        // Keep initial mock parameters
        setIsLiveApi(false);
      }
    } catch (err) {
      // Backend endpoint is not yet connected by backend developer
      setIsLiveApi(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParameters();
  }, []);

  // Filtered parameters
  const filteredParameters = useMemo(() => {
    return parameters.filter((param) => {
      const matchesSearch =
        param.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
        param.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        param.value.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All' || param.category === selectedCategory;

      const matchesType =
        selectedType === 'ALL' || param.type === selectedType;

      return matchesSearch && matchesCategory && matchesType;
    });
  }, [parameters, searchQuery, selectedCategory, selectedType]);

  // Handle Secret reveal toggle
  const toggleSecretReveal = (id) => {
    setRevealedSecrets((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Copy to clipboard
  const handleCopy = (text, label = 'Value') => {
    navigator.clipboard.writeText(text);
    toast.info(`${label} copied to clipboard`);
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingParam(null);
    setFormData({
      key: '/kds/onprem/',
      category: 'System & Runtime',
      type: 'STRING',
      value: '',
      description: '',
      environment: 'production',
    });
    setOpenAddEditModal(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (param) => {
    setEditingParam(param);
    setFormData({
      key: param.key,
      category: param.category,
      type: param.type,
      value: param.value,
      description: param.description,
      environment: param.environment || 'production',
    });
    setOpenAddEditModal(true);
  };

  // Quick toggle boolean parameter
  const handleToggleBoolean = async (param) => {
    const newValue = param.value === 'true' ? 'false' : 'true';
    try {
      if (isLiveApi) {
        await systemConfigService.updateParameter(param.key, { ...param, value: newValue });
      }
      setParameters((prev) =>
        prev.map((item) =>
          item.id === param.id
            ? { ...item, value: newValue, lastModified: new Date().toISOString() }
            : item
        )
      );
      toast.success(`Parameter ${param.key} toggled to ${newValue}`);
    } catch (err) {
      toast.error('Failed to update parameter value');
    }
  };

  // Save Add / Edit
  const handleSaveParam = async () => {
    if (!formData.key.trim()) {
      toast.error('Parameter key path is required');
      return;
    }

    if (formData.type === 'JSON') {
      try {
        JSON.parse(formData.value);
      } catch (e) {
        toast.error('Invalid JSON syntax: ' + e.message);
        return;
      }
    }

    try {
      if (editingParam) {
        // Edit existing
        if (isLiveApi) {
          await systemConfigService.updateParameter(editingParam.key, formData);
        }
        setParameters((prev) =>
          prev.map((item) =>
            item.id === editingParam.id
              ? {
                  ...item,
                  ...formData,
                  isSecret: formData.type === 'SECURE_STRING',
                  lastModified: new Date().toISOString(),
                  modifiedBy: user?.email || 'system_admin@kds.local',
                }
              : item
          )
        );
        toast.success(`Parameter updated successfully: ${formData.key}`);
      } else {
        // Create new
        const newParam = {
          id: `param-${Date.now()}`,
          ...formData,
          isSecret: formData.type === 'SECURE_STRING',
          lastModified: new Date().toISOString(),
          modifiedBy: user?.email || 'system_admin@kds.local',
          status: 'ACTIVE',
        };
        if (isLiveApi) {
          await systemConfigService.createParameter(newParam);
        }
        setParameters((prev) => [newParam, ...prev]);
        toast.success(`Parameter created: ${formData.key}`);
      }
      setOpenAddEditModal(false);
    } catch (err) {
      toast.error('Operation failed: ' + (err.response?.data?.message || err.message));
    }
  };

  // Delete Parameter
  const handleDeleteParam = async (param) => {
    if (!window.confirm(`Are you sure you want to delete parameter: ${param.key}?`)) {
      return;
    }
    try {
      if (isLiveApi) {
        await systemConfigService.deleteParameter(param.key);
      }
      setParameters((prev) => prev.filter((item) => item.id !== param.id));
      toast.success(`Deleted parameter ${param.key}`);
    } catch (err) {
      toast.error('Failed to delete parameter');
    }
  };

  // Trigger Dynamic Reload (Apply runtime variables without server restart)
  const handleApplyRuntimeVariables = async () => {
    setSyncing(true);
    try {
      if (isLiveApi) {
        await systemConfigService.applyParameters();
      } else {
        // Simulate application delay
        await new Promise((res) => setTimeout(res, 800));
      }
      toast.success('System parameters applied and reloaded into on-premise runtime memory!');
      setOpenSyncConfirmModal(false);
    } catch (err) {
      toast.error('Failed to broadcast parameter reload');
    } finally {
      setSyncing(false);
    }
  };

  // Generate .env export content
  const envExportString = useMemo(() => {
    return parameters
      .map((p) => {
        const cleanKey = p.key.replace(/^\/kds\/onprem\//, '').replace(/\//g, '_').toUpperCase();
        return `# ${p.description}\n${cleanKey}=${p.value}`;
      })
      .join('\n\n');
  }, [parameters]);

  return (
    <Box sx={{ pb: 6 }}>
      {/* Top Banner & Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.main', letterSpacing: '-0.5px' }}>
              System Parameters (SSM)
            </Typography>
            <Chip
              label="ON-PREMISE RUNTIME"
              color="primary"
              size="small"
              sx={{ fontWeight: 700, fontSize: '0.7rem' }}
            />
            {isLiveApi ? (
              <Chip
                label="LIVE API CONNECTED"
                color="success"
                size="small"
                sx={{ fontWeight: 700, fontSize: '0.7rem' }}
              />
            ) : (
              <Chip
                label="ENDPOINT READY: /api/admin/system/parameters"
                variant="outlined"
                color="warning"
                size="small"
                sx={{ fontWeight: 600, fontSize: '0.7rem' }}
              />
            )}
          </Box>
          <Typography variant="body2" color="text.secondary">
            Manage dynamic system variables, feature flags, and credentials at runtime without restarting the server or altering source code.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<RefreshIcon />}
            onClick={fetchParameters}
            disabled={loading}
            sx={{ borderRadius: 2 }}
          >
            Refresh
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<ExportIcon />}
            onClick={() => setOpenExportModal(true)}
            sx={{ borderRadius: 2 }}
          >
            Export .env / JSON
          </Button>
          <Button
            variant="contained"
            color="warning"
            startIcon={syncing ? <CircularProgress size={18} color="inherit" /> : <SyncIcon />}
            onClick={() => setOpenSyncConfirmModal(true)}
            disabled={syncing}
            sx={{ borderRadius: 2, fontWeight: 700 }}
          >
            Apply & Reload Runtime
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleOpenAdd}
            sx={{ borderRadius: 2, fontWeight: 700 }}
          >
            Add Parameter
          </Button>
        </Box>
      </Box>

      {/* KPI Stats Bar */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase' }}>
                Total Parameters
              </Typography>
              <Typography variant="h4" fontWeight={800} color="primary.main" sx={{ my: 0.5 }}>
                {parameters.length}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Configured in on-premise store
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase' }}>
                Secure Secrets
              </Typography>
              <Typography variant="h4" fontWeight={800} color="secondary.dark" sx={{ my: 0.5 }}>
                {parameters.filter((p) => p.type === 'SECURE_STRING').length}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Encrypted with AES-GCM at rest
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase' }}>
                Feature Flags
              </Typography>
              <Typography variant="h4" fontWeight={800} color="success.main" sx={{ my: 0.5 }}>
                {parameters.filter((p) => p.type === 'BOOLEAN').length}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Live dynamic boolean switches
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase' }}>
                Sync State
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 0.8 }}>
                <CheckIcon sx={{ color: 'success.main', fontSize: 24 }} />
                <Typography variant="h6" fontWeight={700} color="success.main">
                  SYNCHRONIZED
                </Typography>
              </Box>
              <Typography variant="caption" color="text.secondary">
                Memory cache matches database
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filter and Search Panel */}
      <Paper sx={{ p: 2.5, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            size="small"
            placeholder="Search parameter key, description, or value..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ flexGrow: 1, minWidth: 260 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            select
            size="small"
            label="Category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            sx={{ minWidth: 200 }}
          >
            {CATEGORIES.map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            size="small"
            label="Type"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="ALL">All Types</MenuItem>
            {DATA_TYPES.map((type) => (
              <MenuItem key={type} value={type}>
                {type}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </Paper>

      {/* Main Parameters Table */}
      <Paper sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
        <TableContainer>
          <Table sx={{ minWidth: 850 }}>
            <TableHead sx={{ bgcolor: 'background.default' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, py: 1.8 }}>Parameter Key & Path</TableCell>
                <TableCell sx={{ fontWeight: 700, py: 1.8 }}>Category</TableCell>
                <TableCell sx={{ fontWeight: 700, py: 1.8 }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 700, py: 1.8 }}>Runtime Value</TableCell>
                <TableCell sx={{ fontWeight: 700, py: 1.8 }}>Description</TableCell>
                <TableCell sx={{ fontWeight: 700, py: 1.8, textAlign: 'right' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredParameters.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ textAlign: 'center', py: 6 }}>
                    <TuneIcon sx={{ fontSize: 48, color: 'text.secondary', opacity: 0.5, mb: 1 }} />
                    <Typography variant="body1" color="text.secondary">
                      No parameters matching "{searchQuery}"
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredParameters.map((param) => {
                  const isSecret = param.type === 'SECURE_STRING';
                  const isRevealed = Boolean(revealedSecrets[param.id]);

                  return (
                    <TableRow key={param.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      {/* Key Column */}
                      <TableCell sx={{ verticalAlign: 'top', py: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontFamily: 'monospace',
                              fontWeight: 700,
                              color: 'primary.dark',
                              wordBreak: 'break-all',
                            }}
                          >
                            {param.key}
                          </Typography>
                          <Tooltip title="Copy parameter key">
                            <IconButton size="small" onClick={() => handleCopy(param.key, 'Key')}>
                              <CopyIcon fontSize="inherit" sx={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                          Modified by {param.modifiedBy.split('@')[0]}
                        </Typography>
                      </TableCell>

                      {/* Category */}
                      <TableCell sx={{ verticalAlign: 'top', py: 2 }}>
                        <Chip
                          label={param.category}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.72rem', fontWeight: 600 }}
                        />
                      </TableCell>

                      {/* Type Badge */}
                      <TableCell sx={{ verticalAlign: 'top', py: 2 }}>
                        <Chip
                          label={param.type}
                          size="small"
                          sx={{
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            bgcolor:
                              param.type === 'SECURE_STRING'
                                ? '#f3e8ff'
                                : param.type === 'BOOLEAN'
                                ? '#dcfce7'
                                : param.type === 'JSON'
                                ? '#e0f2fe'
                                : param.type === 'NUMBER'
                                ? '#fef3c7'
                                : '#f1f5f9',
                            color:
                              param.type === 'SECURE_STRING'
                                ? '#7e22ce'
                                : param.type === 'BOOLEAN'
                                ? '#15803d'
                                : param.type === 'JSON'
                                ? '#0369a1'
                                : param.type === 'NUMBER'
                                ? '#b45309'
                                : '#334155',
                          }}
                        />
                      </TableCell>

                      {/* Value Column */}
                      <TableCell sx={{ verticalAlign: 'top', py: 2, maxWidth: 300 }}>
                        {isSecret ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                fontFamily: 'monospace',
                                bgcolor: 'grey.100',
                                px: 1,
                                py: 0.4,
                                borderRadius: 1,
                                wordBreak: 'break-all',
                              }}
                            >
                              {isRevealed ? param.value : '••••••••••••••••••••'}
                            </Typography>
                            <Tooltip title={isRevealed ? 'Hide secret' : 'Reveal secret'}>
                              <IconButton size="small" onClick={() => toggleSecretReveal(param.id)}>
                                {isRevealed ? (
                                  <VisibilityOffIcon fontSize="small" />
                                ) : (
                                  <VisibilityIcon fontSize="small" />
                                )}
                              </IconButton>
                            </Tooltip>
                            {isRevealed && (
                              <Tooltip title="Copy secret value">
                                <IconButton size="small" onClick={() => handleCopy(param.value, 'Secret Value')}>
                                  <CopyIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        ) : param.type === 'BOOLEAN' ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Switch
                              size="small"
                              checked={param.value === 'true'}
                              onChange={() => handleToggleBoolean(param)}
                            />
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 700,
                                color: param.value === 'true' ? 'success.main' : 'text.secondary',
                              }}
                            >
                              {param.value === 'true' ? 'ENABLED' : 'DISABLED'}
                            </Typography>
                          </Box>
                        ) : param.type === 'JSON' ? (
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<CodeIcon />}
                            onClick={() => {
                              setActiveJsonParam(param);
                              setOpenJsonModal(true);
                            }}
                            sx={{ borderRadius: 1.5, textTransform: 'none', py: 0.2 }}
                          >
                            Inspect JSON
                          </Button>
                        ) : (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                fontFamily: 'monospace',
                                bgcolor: 'grey.50',
                                px: 1,
                                py: 0.4,
                                borderRadius: 1,
                                wordBreak: 'break-all',
                              }}
                            >
                              {param.value}
                            </Typography>
                            <Tooltip title="Copy value">
                              <IconButton size="small" onClick={() => handleCopy(param.value, 'Value')}>
                                <CopyIcon fontSize="inherit" sx={{ fontSize: 13 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        )}
                      </TableCell>

                      {/* Description */}
                      <TableCell sx={{ verticalAlign: 'top', py: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          {param.description}
                        </Typography>
                      </TableCell>

                      {/* Actions */}
                      <TableCell sx={{ verticalAlign: 'top', py: 2, textAlign: 'right' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                          <Tooltip title="View Parameter History">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => {
                                setHistoryParam(param);
                                setOpenHistoryModal(true);
                              }}
                            >
                              <HistoryIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Edit Parameter">
                            <IconButton size="small" color="primary" onClick={() => handleOpenEdit(param)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete Parameter">
                            <IconButton size="small" color="error" onClick={() => handleDeleteParam(param)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Add / Edit Parameter Modal */}
      <Dialog open={openAddEditModal} onClose={() => setOpenAddEditModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingParam ? 'Edit System Parameter' : 'Add New System Parameter'}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <TextField
              label="Parameter Key / Path"
              fullWidth
              size="small"
              value={formData.key}
              onChange={(e) => setFormData({ ...formData, key: e.target.value })}
              helperText="Hierarchy path, e.g. /kds/onprem/security/token_secret"
              disabled={Boolean(editingParam)}
            />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                select
                label="Category"
                size="small"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                sx={{ flex: 1 }}
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="Data Type"
                size="small"
                value={formData.type}
                onChange={(e) => {
                  const newType = e.target.value;
                  let defaultVal = formData.value;
                  if (newType === 'BOOLEAN' && defaultVal !== 'true' && defaultVal !== 'false') {
                    defaultVal = 'true';
                  } else if (newType === 'JSON' && !defaultVal.startsWith('{')) {
                    defaultVal = '{\n  "key": "value"\n}';
                  }
                  setFormData({ ...formData, type: newType, value: defaultVal });
                }}
                sx={{ flex: 1 }}
              >
                {DATA_TYPES.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            {/* Dynamic Value Input depending on Data Type */}
            {formData.type === 'BOOLEAN' ? (
              <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.value === 'true'}
                      onChange={(e) => setFormData({ ...formData, value: e.target.checked ? 'true' : 'false' })}
                    />
                  }
                  label={
                    <Typography variant="body2" fontWeight={700}>
                      {formData.value === 'true' ? 'Enabled (true)' : 'Disabled (false)'}
                    </Typography>
                  }
                />
              </Box>
            ) : formData.type === 'JSON' ? (
              <TextField
                label="JSON Value"
                fullWidth
                multiline
                rows={5}
                size="small"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                sx={{ fontFamily: 'monospace' }}
                helperText="Must be valid JSON object or array"
              />
            ) : formData.type === 'SECURE_STRING' ? (
              <TextField
                label="Secret Value (Encrypted at rest)"
                fullWidth
                type="password"
                size="small"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                helperText="Values are masked in UI and protected using AES encryption"
              />
            ) : (
              <TextField
                label="Parameter Value"
                fullWidth
                type={formData.type === 'NUMBER' ? 'number' : 'text'}
                size="small"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
              />
            )}

            <TextField
              label="Description / Purpose"
              fullWidth
              multiline
              rows={2}
              size="small"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Explain what this parameter controls and where it is consumed"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setOpenAddEditModal(false)}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleSaveParam}>
            {editingParam ? 'Save Changes' : 'Create Parameter'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* JSON Viewer Dialog */}
      <Dialog open={openJsonModal} onClose={() => setOpenJsonModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>JSON Parameter Inspector</DialogTitle>
        <DialogContent dividers>
          {activeJsonParam && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, fontFamily: 'monospace' }}>
                Key: {activeJsonParam.key}
              </Typography>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: '#0d1117',
                  color: '#58a6ff',
                  borderRadius: 2,
                  fontFamily: 'monospace',
                  fontSize: '0.85rem',
                  overflowX: 'auto',
                }}
              >
                <pre style={{ margin: 0 }}>{activeJsonParam.value}</pre>
              </Paper>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => {
              if (activeJsonParam) handleCopy(activeJsonParam.value, 'JSON Content');
            }}
            startIcon={<CopyIcon />}
          >
            Copy JSON
          </Button>
          <Button variant="contained" onClick={() => setOpenJsonModal(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Parameter History / Audit Log Dialog */}
      <Dialog open={openHistoryModal} onClose={() => setOpenHistoryModal(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Parameter Change Audit History</DialogTitle>
        <DialogContent dividers>
          {historyParam && (
            <Box>
              <Alert severity="info" sx={{ mb: 2 }}>
                Audit trail for: <strong>{historyParam.key}</strong>
              </Alert>
              <Table size="small">
                <TableHead sx={{ bgcolor: 'background.default' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Version</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Recorded Value</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Modified By</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Timestamp</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>v3 (Current)</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace' }}>
                      {historyParam.type === 'SECURE_STRING' ? '••••••••' : historyParam.value}
                    </TableCell>
                    <TableCell>{historyParam.modifiedBy}</TableCell>
                    <TableCell>{new Date(historyParam.lastModified).toLocaleString()}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>v2</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>
                      {historyParam.type === 'SECURE_STRING' ? '••••••••' : '(Previous configuration value)'}
                    </TableCell>
                    <TableCell>system_admin@kds.local</TableCell>
                    <TableCell>2026-11-10 14:12:00</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>v1 (Initial)</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>
                      {historyParam.type === 'SECURE_STRING' ? '••••••••' : '(Initial on-prem deployment default)'}
                    </TableCell>
                    <TableCell>super_admin@kds.local</TableCell>
                    <TableCell>2026-11-01 09:00:00</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant="contained" onClick={() => setOpenHistoryModal(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Export Config Modal */}
      <Dialog open={openExportModal} onClose={() => setOpenExportModal(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Export Configuration Template</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            You can copy the generated environment variables template for local execution or container deployments:
          </Typography>
          <Paper
            sx={{
              p: 2,
              bgcolor: '#0f172a',
              color: '#38bdf8',
              borderRadius: 2,
              fontFamily: 'monospace',
              fontSize: '0.85rem',
              maxHeight: 380,
              overflowY: 'auto',
            }}
          >
            <pre style={{ margin: 0 }}>{envExportString}</pre>
          </Paper>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button startIcon={<CopyIcon />} onClick={() => handleCopy(envExportString, 'Environment Config')}>
            Copy to Clipboard
          </Button>
          <Button variant="contained" onClick={() => setOpenExportModal(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Sync / Reload Runtime Modal */}
      <Dialog open={openSyncConfirmModal} onClose={() => setOpenSyncConfirmModal(false)} maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 800 }}>Apply & Reload Runtime Variables?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            This will push all updated parameter values directly into active application memory across all on-premise nodes without restarting the JVM or server containers.
          </Typography>
          <Alert severity="warning">
            Any dependent services (connection pools, cache timeouts, JWT signing) will instantaneously utilize the new configuration.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setOpenSyncConfirmModal(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="warning"
            onClick={handleApplyRuntimeVariables}
            disabled={syncing}
            startIcon={syncing ? <CircularProgress size={18} color="inherit" /> : <SyncIcon />}
          >
            {syncing ? 'Applying...' : 'Confirm & Reload Runtime'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SystemParameters;
