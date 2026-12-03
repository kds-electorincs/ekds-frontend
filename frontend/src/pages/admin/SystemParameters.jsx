import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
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
  Tooltip,
  Alert,
  InputAdornment,
  CircularProgress,
  Tabs,
  Tab,
  TablePagination,
} from '@mui/material';
import {
  Edit as EditIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  History as HistoryIcon,
  Lock as LockIcon,
  LockOpen as LockOpenIcon,
  Restore as ResetIcon,
  Save as SaveIcon,
  Close as CloseIcon,
  Tune as TuneIcon,
} from '@mui/icons-material';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { systemConfigService, systemSudoService } from '../../services/apiServices';
import SudoModal from '../../components/admin/SudoModal';
import ChangePasswordDialog from '../../components/admin/ChangePasswordDialog';

const getPrefixGroup = (key) => {
  const parts = String(key || '').split('.');
  if (parts.length >= 2) return `${parts[0]}.${parts[1]}`;
  return parts[0] || 'other';
};

const getValueHint = (key) => {
  if (/cron/i.test(key)) return 'Spring 6-field cron (e.g. "0 30 2 * * *"), "-" disables';
  if (/interval|timeout|ttl|delay|duration|retention|max-age|debounce/i.test(key)) {
    return 'Duration (e.g. PT10S, 10s, 30m)';
  }
  if (key.startsWith('logging.level')) return 'Log level: TRACE, DEBUG, INFO, WARN, ERROR, OFF';
  return '';
};

const formatCountdown = (expiresAt) => {
  if (!expiresAt) return '';
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (diffMs <= 0) return 'Expired';
  const totalSec = Math.floor(diffMs / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

const SystemParameters = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialKeyParam = searchParams.get('key') || '';

  // Sudo state — IN MEMORY ONLY
  const [sudoToken, setSudoToken] = useState(null);
  const [sudoExpiresAt, setSudoExpiresAt] = useState(null);
  const [countdown, setCountdown] = useState('');
  const [sudoModalOpen, setSudoModalOpen] = useState(false);
  const [changePwdOpen, setChangePwdOpen] = useState(false);
  const pendingActionRef = useRef(null);

  // Tabs: 0 = Variables, 1 = History
  const [activeTab, setActiveTab] = useState(0);

  // Properties state
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState(initialKeyParam);
  const [selectedGroup, setSelectedGroup] = useState('ALL');

  // Inline edit state
  const [editingKey, setEditingKey] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [editError, setEditError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null); // { key, value, isReset }

  // Audit history state
  const [auditRows, setAuditRows] = useState([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditPage, setAuditPage] = useState(0);
  const [auditSize, setAuditSize] = useState(50);
  const [auditKeyFilter, setAuditKeyFilter] = useState('');
  const [auditLoading, setAuditLoading] = useState(false);

  // Countdown timer
  useEffect(() => {
    if (!sudoExpiresAt) {
      setCountdown('');
      return;
    }
    const tick = () => {
      const text = formatCountdown(sudoExpiresAt);
      setCountdown(text);
      if (text === 'Expired') {
        setSudoToken(null);
        setSudoExpiresAt(null);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [sudoExpiresAt]);

  const handleSudoError = useCallback((err, retryFn) => {
    const status = err?.response?.status;
    const reason = err?.response?.data?.reason;
    if (status === 403 && reason === 'SUDO_REQUIRED') {
      setSudoToken(null);
      setSudoExpiresAt(null);
      pendingActionRef.current = retryFn;
      setSudoModalOpen(true);
      return true;
    }
    return false;
  }, []);

  const fetchProperties = useCallback(
    async (tokenOverride = null) => {
      const token = tokenOverride ?? sudoToken;
      setLoading(true);
      setError(null);
      try {
        const resp = await systemConfigService.getProperties(token);
        const data = resp?.data || resp;
        setProperties(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!handleSudoError(err, (newToken) => fetchProperties(newToken))) {
          setError(err?.response?.data?.detail || err.message || 'Failed to load system properties');
        }
      } finally {
        setLoading(false);
      }
    },
    [sudoToken, handleSudoError]
  );

  const fetchAudit = useCallback(
    async (tokenOverride = null, pageOverride = auditPage, keyOverride = auditKeyFilter) => {
      const token = tokenOverride ?? sudoToken;
      setAuditLoading(true);
      try {
        const resp = await systemConfigService.getAudit(
          { key: keyOverride, page: pageOverride, size: auditSize },
          token
        );
        const data = resp?.data || resp;
        setAuditRows(Array.isArray(data?.content) ? data.content : []);
        setAuditTotal(Number(data?.totalElements || 0));
      } catch (err) {
        if (!handleSudoError(err, (newToken) => fetchAudit(newToken, pageOverride, keyOverride))) {
          toast.error(err?.response?.data?.detail || 'Failed to load audit history');
        }
      } finally {
        setAuditLoading(false);
      }
    },
    [sudoToken, auditPage, auditSize, auditKeyFilter, handleSudoError]
  );

  useEffect(() => {
    fetchProperties();
  }, []);

  useEffect(() => {
    if (activeTab === 1 && sudoToken) {
      fetchAudit();
    }
  }, [activeTab, auditPage]);

  const handleSudoSuccess = (newToken, expiresAt) => {
    setSudoToken(newToken);
    setSudoExpiresAt(expiresAt);
    setSudoModalOpen(false);
    toast.success('Sudo unlocked for 15 minutes');
    if (pendingActionRef.current) {
      const fn = pendingActionRef.current;
      pendingActionRef.current = null;
      fn(newToken);
    }
  };

  const handleLockSudo = async () => {
    if (!sudoToken) return;
    try {
      await systemSudoService.lock(sudoToken);
    } catch (_) {
      // ignore
    } finally {
      setSudoToken(null);
      setSudoExpiresAt(null);
      toast.info('Sudo session locked');
    }
  };

  const groups = useMemo(() => {
    const set = new Set(properties.map((p) => getPrefixGroup(p.key)));
    return ['ALL', ...Array.from(set).sort()];
  }, [properties]);

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return properties.filter((p) => {
      const matchesGroup = selectedGroup === 'ALL' || getPrefixGroup(p.key) === selectedGroup;
      const matchesSearch =
        !q ||
        p.key.toLowerCase().includes(q) ||
        String(p.value ?? '').toLowerCase().includes(q);
      return matchesGroup && matchesSearch;
    });
  }, [properties, searchQuery, selectedGroup]);

  const startEdit = (prop) => {
    setEditingKey(prop.key);
    setEditValue(prop.value ?? '');
    setEditError(null);
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setEditValue('');
    setEditError(null);
  };

  const requestSave = (key, value, isReset = false) => {
    setConfirmTarget({ key, value, isReset });
    setConfirmSaveOpen(true);
  };

  const executeSave = async (tokenOverride = null) => {
    if (!confirmTarget) return;
    const { key, value } = confirmTarget;
    const token = tokenOverride ?? sudoToken;
    setSaving(true);
    setEditError(null);
    try {
      const updated = await systemConfigService.updateProperty(key, value, token);
      const row = updated?.data || updated;
      setProperties((prev) => prev.map((p) => (p.key === key ? { ...p, ...row } : p)));
      toast.success(`Updated ${key}`);
      setEditingKey(null);
      setConfirmSaveOpen(false);
      setConfirmTarget(null);
    } catch (err) {
      setConfirmSaveOpen(false);
      if (!handleSudoError(err, (newToken) => executeSave(newToken))) {
        const status = err?.response?.status;
        const detail = err?.response?.data?.detail || err?.response?.data?.message || err.message;
        if (status === 400) {
          setEditError(detail || 'Invalid value');
        } else if (status === 404) {
          setEditError('This key is unknown or not editable.');
        } else {
          toast.error(detail || 'Failed to update property');
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const openHistoryForKey = (key) => {
    setAuditKeyFilter(key);
    setAuditPage(0);
    setActiveTab(1);
    fetchAudit(sudoToken, 0, key);
  };

  return (
    <Box sx={{ pb: 6 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.main' }}>
              System Variables
            </Typography>
            {sudoToken ? (
              <Chip
                icon={<LockOpenIcon />}
                label={`Sudo Active (${countdown || '...'})`}
                color="success"
                size="small"
                sx={{ fontWeight: 700 }}
              />
            ) : (
              <Chip
                icon={<LockIcon />}
                label="Sudo Locked"
                color="warning"
                size="small"
                sx={{ fontWeight: 700 }}
              />
            )}
          </Box>
          <Typography variant="body2" color="text.secondary">
            Live runtime configuration stored in PostgreSQL. Changes apply immediately unless marked restart required.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {sudoToken ? (
            <Button variant="outlined" color="warning" startIcon={<LockIcon />} onClick={handleLockSudo}>
              Lock Sudo
            </Button>
          ) : (
            <Button variant="contained" color="warning" startIcon={<LockOpenIcon />} onClick={() => setSudoModalOpen(true)}>
              Unlock Sudo
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => (activeTab === 0 ? fetchProperties() : fetchAudit())}
            disabled={loading || auditLoading}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 3, borderRadius: 3 }}>
        <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ px: 2 }}>
          <Tab label={`Variables (${properties.length})`} />
          <Tab label="History (Audit Log)" />
        </Tabs>
      </Paper>

      {activeTab === 0 ? (
        <>
          {/* Filters */}
          <Paper sx={{ p: 2, mb: 3, borderRadius: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Search key or value..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (searchParams.get('key')) setSearchParams({});
              }}
              sx={{ flexGrow: 1, minWidth: 240 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              size="small"
              label="Prefix Group"
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              sx={{ minWidth: 200 }}
            >
              {groups.map((g) => (
                <MenuItem key={g} value={g}>
                  {g}
                </MenuItem>
              ))}
            </TextField>
          </Paper>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Properties Table */}
          <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <TableContainer>
              <Table size="small">
                <TableHead sx={{ bgcolor: 'background.default' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, py: 1.5 }}>Key</TableCell>
                    <TableCell sx={{ fontWeight: 700, py: 1.5 }}>Value</TableCell>
                    <TableCell sx={{ fontWeight: 700, py: 1.5 }}>Default</TableCell>
                    <TableCell sx={{ fontWeight: 700, py: 1.5 }}>Apply Mode</TableCell>
                    <TableCell sx={{ fontWeight: 700, py: 1.5, textAlign: 'right' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} sx={{ textAlign: 'center', py: 5 }}>
                        <CircularProgress size={28} />
                      </TableCell>
                    </TableRow>
                  ) : filteredProperties.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} sx={{ textAlign: 'center', py: 5 }}>
                        <TuneIcon sx={{ fontSize: 40, color: 'text.secondary', opacity: 0.5, mb: 1 }} />
                        <Typography variant="body2" color="text.secondary">
                          {sudoToken ? 'No matching system variables found.' : 'Unlock sudo to view system variables.'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProperties.map((prop) => {
                      const isEditing = editingKey === prop.key;
                      const hint = getValueHint(prop.key);

                      return (
                        <TableRow key={prop.id || prop.key} hover>
                          <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem' }}>
                            {prop.key}
                          </TableCell>
                          <TableCell sx={{ minWidth: 240 }}>
                            {isEditing ? (
                              <Box>
                                <TextField
                                  size="small"
                                  fullWidth
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  error={Boolean(editError)}
                                  helperText={editError || hint}
                                  autoFocus
                                />
                              </Box>
                            ) : (
                              <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                                {prop.value}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.78rem', color: 'text.secondary' }}>
                            {prop.defaultValue ?? '—'}
                          </TableCell>
                          <TableCell>
                            {prop.restartRequired ? (
                              <Chip label="Restart required" color="warning" size="small" sx={{ fontSize: '0.7rem', fontWeight: 700 }} />
                            ) : (
                              <Chip label="Applies live" color="success" size="small" sx={{ fontSize: '0.7rem', fontWeight: 700 }} />
                            )}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            {isEditing ? (
                              <>
                                <Tooltip title="Save">
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={() => requestSave(prop.key, editValue, false)}
                                    disabled={saving}
                                  >
                                    <SaveIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Cancel">
                                  <IconButton size="small" onClick={cancelEdit} disabled={saving}>
                                    <CloseIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </>
                            ) : (
                              <>
                                <Tooltip title="Edit">
                                  <IconButton size="small" color="primary" onClick={() => startEdit(prop)}>
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                {prop.defaultValue !== undefined && prop.value !== prop.defaultValue && (
                                  <Tooltip title="Reset to default">
                                    <IconButton
                                      size="small"
                                      color="warning"
                                      onClick={() => requestSave(prop.key, prop.defaultValue, true)}
                                    >
                                      <ResetIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                )}
                                <Tooltip title="View History">
                                  <IconButton size="small" onClick={() => openHistoryForKey(prop.key)}>
                                    <HistoryIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </>
      ) : (
        /* History Tab */
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Box sx={{ p: 2, display: 'flex', gap: 2, alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
            <TextField
              size="small"
              label="Filter by key"
              value={auditKeyFilter}
              onChange={(e) => setAuditKeyFilter(e.target.value)}
              sx={{ minWidth: 280 }}
            />
            <Button
              variant="contained"
              size="small"
              onClick={() => {
                setAuditPage(0);
                fetchAudit(sudoToken, 0, auditKeyFilter);
              }}
            >
              Filter
            </Button>
            {auditKeyFilter && (
              <Button
                size="small"
                onClick={() => {
                  setAuditKeyFilter('');
                  setAuditPage(0);
                  fetchAudit(sudoToken, 0, '');
                }}
              >
                Clear
              </Button>
            )}
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: 'background.default' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Changed At</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Key</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Old → New</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Changed By</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Source</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {auditLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4 }}>
                      <CircularProgress size={24} />
                    </TableCell>
                  </TableRow>
                ) : auditRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        No audit records found.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  auditRows.map((row, i) => (
                    <TableRow key={row.id || i} hover>
                      <TableCell sx={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                        {row.changedAt ? new Date(row.changedAt).toLocaleString() : '—'}
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.78rem', fontWeight: 700 }}>
                        {row.key}
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>
                        <span style={{ color: '#ef4444' }}>{row.oldValue ?? 'null'}</span>
                        {' → '}
                        <span style={{ color: '#10b981', fontWeight: 700 }}>{row.newValue ?? 'null'}</span>
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.78rem' }}>{row.changedBy ?? '—'}</TableCell>
                      <TableCell>
                        <Chip
                          label={row.source || 'API'}
                          size="small"
                          color={row.source === 'RECONCILE' ? 'warning' : 'primary'}
                          variant="outlined"
                          sx={{ fontSize: '0.7rem', fontWeight: 700 }}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={auditTotal}
            page={auditPage}
            onPageChange={(_, newPage) => setAuditPage(newPage)}
            rowsPerPage={auditSize}
            rowsPerPageOptions={[50]}
          />
        </Paper>
      )}

      {/* Confirm Save / Reset Dialog */}
      <Dialog open={confirmSaveOpen} onClose={() => !saving && setConfirmSaveOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {confirmTarget?.isReset ? 'Reset to Default?' : 'Confirm Property Update'}
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ mb: 1 }}>
            <strong>Key:</strong> <code>{confirmTarget?.key}</code>
          </Typography>
          <Typography variant="body2">
            <strong>New Value:</strong> <code>{confirmTarget?.value}</code>
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmSaveOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button variant="contained" onClick={() => executeSave()} disabled={saving}>
            {saving ? 'Saving...' : 'Confirm'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Sudo Modal */}
      <SudoModal
        open={sudoModalOpen}
        onClose={() => setSudoModalOpen(false)}
        onSuccess={handleSudoSuccess}
        onOpenChangePassword={() => setChangePwdOpen(true)}
      />

      {/* Change Password Dialog */}
      <ChangePasswordDialog open={changePwdOpen} onClose={() => setChangePwdOpen(false)} />
    </Box>
  );
};

export default SystemParameters;
