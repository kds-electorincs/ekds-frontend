import React, { useState } from 'react';
import { Box, Drawer, AppBar, Toolbar, List, Typography, Divider, IconButton, ListItem, ListItemButton, ListItemIcon, ListItemText, useTheme, useMediaQuery } from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Inventory as InventoryIcon,
  ShoppingCart as ShoppingCartIcon,
  People as PeopleIcon,
  BarChart as BarChartIcon,
  Logout as LogoutIcon,
  Category as CategoryIcon,
  PhotoLibrary as PhotoLibraryIcon,
  AdminPanelSettings as SecurityIcon,
  History as HistoryIcon,
  Settings as SettingsIcon,
  Build as BuildIcon,
  Warning as WarningIcon,
  LocalShipping as LocalShippingIcon,
  Tune as TuneIcon,
  Speed as SpeedIcon,
} from '@mui/icons-material';
import { Link as RouterLink, Outlet, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PERMISSIONS } from '../../constants/permissions';
import ChangePasswordDialog from '../../components/admin/ChangePasswordDialog';
import LockResetIcon from '@mui/icons-material/LockReset';

const drawerWidth = 260;

const DashboardLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [changePwdOpen, setChangePwdOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, hasPermission } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const allMenuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin/dashboard', permission: PERMISSIONS.VIEW_DASHBOARD },
    { text: 'Categories', icon: <CategoryIcon />, path: '/admin/categories', permission: PERMISSIONS.MANAGE_CATEGORIES },
    { text: 'Products', icon: <InventoryIcon />, path: '/admin/products', permission: PERMISSIONS.MANAGE_PRODUCTS },
    { text: 'Catalog Config', icon: <SettingsIcon />, path: '/admin/catalog-config', permission: PERMISSIONS.MANAGE_CONFIG },
    { text: 'Orders', icon: <ShoppingCartIcon />, path: '/admin/orders', permission: PERMISSIONS.MANAGE_ORDERS },
    { text: 'Delivery Rates', icon: <LocalShippingIcon />, path: '/admin/delivery-rates', permission: PERMISSIONS.MANAGE_DELIVERY_RATES },
    { text: 'Discrepancies', icon: <WarningIcon />, path: '/admin/discrepancies', permission: PERMISSIONS.MANAGE_DISCREPANCIES },
    { text: 'Privacy & DPDP', icon: <SecurityIcon />, path: '/admin/privacy', permission: PERMISSIONS.VIEW_USERS },
    { text: 'Storage Maintenance', icon: <BuildIcon />, path: '/admin/maintenance', permission: PERMISSIONS.MANAGE_MAINTENANCE },
    { text: 'System Variables', icon: <TuneIcon />, path: '/admin/system-parameters', permission: PERMISSIONS.MANAGE_SYSTEM_PARAMETERS },
    { text: 'System Matrix', icon: <SpeedIcon />, path: '/admin/system-analytics', permission: PERMISSIONS.VIEW_SYSTEM_ANALYTICS },
    { text: 'Staff & RBAC', icon: <SecurityIcon />, path: '/admin/staff', permission: PERMISSIONS.MANAGE_STAFF },
  ];

  const menuItems = allMenuItems.filter(item => hasPermission(item.permission));

  const drawer = (
    <div>
      <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main', letterSpacing: '-0.5px' }}>
          ARCHANA / KDS
        </Typography>
      </Toolbar>
      <Divider />
      <List sx={{ px: 2, mt: 1, pb: 12 }}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== '/admin/dashboard' && location.pathname.startsWith(item.path));
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.8 }}>
              <ListItemButton
                component={RouterLink}
                to={item.path}
                selected={isActive}
                sx={{
                  borderRadius: 2,
                  py: 1,
                  '&.Mui-selected': {
                    backgroundColor: 'primary.main',
                    color: 'white',
                    '& .MuiListItemIcon-root': { color: 'white' },
                    '&:hover': { backgroundColor: 'primary.dark' },
                  },
                  '&:hover': { backgroundColor: 'action.hover' },
                }}
              >
                <ListItemIcon sx={{ color: isActive ? 'white' : 'primary.main', minWidth: 38 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} slotProps={{
                  primary: { fontWeight: isActive ? 700 : 500, fontSize: '0.9rem' }
                }} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Box sx={{ position: 'sticky', bottom: 0, width: '100%', px: 2, py: 2, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ px: 1, mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.fullName || user?.name || 'Admin User'}
            </Typography>
            <span style={{
              fontSize: '0.68rem',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '999px',
              backgroundColor: user?.isSuperAdmin ? '#fef3c7' : user?.isSystemAdmin ? '#ede9fe' : '#e0f2fe',
              color: user?.isSuperAdmin ? '#92400e' : user?.isSystemAdmin ? '#6d28d9' : '#0369a1',
              border: `1px solid ${user?.isSuperAdmin ? '#fde68a' : user?.isSystemAdmin ? '#ddd6fe' : '#bae6fd'}`,
              letterSpacing: '0.04em'
            }}>
              {user?.isSuperAdmin ? 'SUPER ADMIN' : user?.isSystemAdmin ? 'SYSTEM ADMIN' : 'STAFF ADMIN'}
            </span>
          </Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.email || 'admin@kds.local'}
          </Typography>
        </Box>
        <ListItemButton onClick={() => setChangePwdOpen(true)} sx={{ borderRadius: 2, color: 'primary.main', py: 0.8, mb: 0.5 }}>
          <ListItemIcon sx={{ color: 'primary.main', minWidth: 36 }}>
            <LockResetIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Change Password" slotProps={{ primary: { fontWeight: 600, fontSize: '0.85rem' } }} />
        </ListItemButton>
        <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2, color: 'error.main', py: 0.8 }}>
          <ListItemIcon sx={{ color: 'error.main', minWidth: 36 }}>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Logout" slotProps={{ primary: { fontWeight: 600, fontSize: '0.85rem' } }} />
        </ListItemButton>
      </Box>
    </div>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: 'background.paper',
          color: 'text.primary',
          boxShadow: 'none',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 600 }}>
            {menuItems.find(item => item.path === location.pathname)?.text || 'Admin Panel'}
          </Typography>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
        aria-label="mailbox folders"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, borderRight: 'none', boxShadow: '4px 0 20px 0 rgba(0,0,0,0.02)' },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: '64px',
        }}
      >
        <Outlet />
      </Box>
      <ChangePasswordDialog open={changePwdOpen} onClose={() => setChangePwdOpen(false)} />
    </Box>
  );
};

export default DashboardLayout;
