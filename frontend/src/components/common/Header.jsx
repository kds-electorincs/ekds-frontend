import React, { useState, useEffect, useRef } from 'react';
import { 
  AppBar, Toolbar, Typography, Button, IconButton, Box, Drawer, 
  List, ListItem, ListItemText, useMediaQuery, useTheme, Badge, 
  InputBase, Paper, Menu, MenuItem, Divider, Tooltip, Grid, ListItemButton,
  Select, CircularProgress, ClickAwayListener, Chip
} from '@mui/material';
import { 
  Menu as MenuIcon, 
  Search as SearchIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  AccountCircle as AccountCircleIcon,
  ShoppingCart as ShoppingCartIcon,
  Description as QuoteIcon,
  ExitToApp as ExitToAppIcon,
  Dashboard as DashboardIcon,
  Person as PersonIcon,
  Inventory as InventoryIcon,
  Close as CloseIcon,
  ArrowForwardIos as ArrowForwardIosIcon,
  LocalShipping as ShippingIcon,
  Info as InfoIcon,
  ContactSupport as ContactIcon
} from '@mui/icons-material';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useCart } from '../../context/CartContext';
import CartDrawer from '../cart/CartDrawer';
import { categoryPublicService, productPublicService, searchService } from '../../services/apiServices';
import { ROLES } from '../../constants/roles';
import { formatPrice as formatScaledPrice } from '../../utils/priceUtils';
import BrandLogo from './BrandLogo';
import EmailVerificationBanner from './EmailVerificationBanner';
import { track } from '../../lib/analytics';

const Header = () => {
  const { cartItemCount, toggleCartDrawer } = useCart();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  
  // Autocomplete Search State
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceTimeout = useRef(null);
  
  // Mega Menu State
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [megaMenuData, setMegaMenuData] = useState([]);
  const [selectedCatIndex, setSelectedCatIndex] = useState(0);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { currency, setCurrency, supportedCurrencies, showCurrencySelector } = useCurrency();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryPublicService.listCategories();
        const data = response?.data?.content || response?.data || response?.categories || response || [];
        const formatted = (Array.isArray(data) ? data : []).filter(c => c && (c.name || c.title)).map(cat => ({
          id: cat.id || cat._id,
          name: cat.name || cat.title,
          slug: cat.slug || cat.name?.toLowerCase().replace(/\s+/g, '-'),
          subcategories: (cat.segments || cat.subcategories || []).map(seg => ({
            name: seg.name || seg.title || seg,
            items: (seg.attributes || seg.items || []).map(attr => attr.attrKey || attr.name || attr)
          }))
        }));
        setMegaMenuData(formatted);
      } catch (err) {
        console.error("Failed to fetch categories for navigation:", err);
        setMegaMenuData([]);
      }
    };
    fetchCategories();
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchVal(val);
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    
    if (val.trim().length >= 2) {
      setSearching(true);
      setShowSuggestions(true);
      debounceTimeout.current = setTimeout(async () => {
        try {
          let items = [];
          const extractItems = (res) => {
            if (!res) return [];
            if (Array.isArray(res)) return res;
            if (Array.isArray(res.content)) return res.content;
            if (Array.isArray(res.data?.content)) return res.data.content;
            if (Array.isArray(res.products)) return res.products;
            if (Array.isArray(res.data?.products)) return res.data.products;
            if (Array.isArray(res.data)) return res.data;
            return [];
          };

          try {
            const searchRes = await searchService.search({ q: val.trim(), size: 6 });
            items = extractItems(searchRes);
          } catch (meiliErr) {
            console.warn("Search service offline/failed, falling back to storefront products:", meiliErr);
          }

          // Fallback if Meilisearch returned empty or failed
          if (!items || items.length === 0) {
            try {
              let res;
              try {
                res = await productPublicService.listProducts({ size: 100 });
              } catch (e503) {
                res = await productPublicService.listProducts({ size: 100, currency: 'INR' });
              }
              const rawList = extractItems(res);
              const qLower = val.trim().toLowerCase();
              const filtered = rawList.filter(p => {
                const pName = (p.name || p.title || '').toLowerCase();
                const pMpn = (p.mpn || p.partNumber || p.sku || '').toLowerCase();
                const pBrand = (p.brand || p.manufacturer || '').toLowerCase();
                const pCat = ((typeof p.category === 'object' ? p.category?.name : p.category) || '').toLowerCase();
                return pName.includes(qLower) || pMpn.includes(qLower) || pBrand.includes(qLower) || pCat.includes(qLower);
              });
              items = filtered.slice(0, 6);
            } catch (fallbackErr) {
              console.error("Fallback product search failed:", fallbackErr);
            }
          }

          setSuggestions(Array.isArray(items) ? items : []);
        } catch (err) {
          setSuggestions([]);
        } finally {
          setSearching(false);
        }
      }, 300);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
      setSearching(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (searchVal.trim()) {
      track('search', { search_term: searchVal.trim().slice(0, 100), search_location: 'header' });
      navigate(`/products?search=${encodeURIComponent(searchVal.trim())}`);
    } else {
      navigate('/products');
    }
  };

  const handleSuggestionClick = (productId) => {
    setShowSuggestions(false);
    setSearchVal('');
    navigate(`/product/${productId}`);
  };

  const handleUserMenuClick = (event) => setAnchorEl(event.currentTarget);
  const handleUserMenuClose = () => setAnchorEl(null);
  const handleLogoutClick = () => {
    handleUserMenuClose();
    logout();
    navigate('/');
  };

  const isAdmin = user && (Object.values(ROLES).includes(user.role) || ['ADMIN', 'MANAGER', 'STAFF'].includes(user.role));

  return (
    <Box 
      sx={{ 
        flexGrow: 1, 
        position: 'sticky', 
        top: 0, 
        zIndex: 1100, 
        boxShadow: scrolled ? '0 10px 30px rgba(15, 23, 42, 0.12)' : '0 4px 20px rgba(0,0,0,0.06)',
        transition: 'all 0.3s ease'
      }}
    >
      {/* 1. Top Enterprise Announcement & Utility Bar */}
      <Box sx={{ backgroundColor: 'var(--surface-dark)', color: 'var(--text-inverse)', px: { xs: 1.5, sm: 3, lg: 6 }, py: 0.75, fontSize: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 1320, mx: 'auto', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            <Chip label="ISO 9001:2015" size="small" sx={{ height: 20, fontSize: '0.6875rem', bgcolor: 'secondary.main', color: 'primary.dark', fontWeight: 800 }} />
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)', fontWeight: 500, display: { xs: 'none', md: 'inline' } }}>
              Free Express Delivery on Bulk Orders over ₹15,000 | 100% Genuine Traceable Components
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2.5 }, flexShrink: 0 }}>
            {showCurrencySelector && supportedCurrencies.length > 1 && (
              <Select
                value={currency || 'INR'}
                onChange={(e) => setCurrency(e.target.value)}
                size="small"
                variant="standard"
                inputProps={{ 'aria-label': 'Select currency' }}
                sx={{
                  color: 'white',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  '& .MuiSelect-icon': { color: 'white' },
                  '&:before': { display: 'none' },
                  '&:after': { display: 'none' },
                }}
              >
                {supportedCurrencies.map((code) => (
                  <MenuItem key={code} value={code}>{code}</MenuItem>
                ))}
              </Select>
            )}
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 2.5 }}>
              <RouterLink to="/about" style={{ color: 'rgba(255,255,255,0.88)', textDecoration: 'none', fontWeight: 600 }}>
                About Us
              </RouterLink>
              <RouterLink to="/contact" style={{ color: 'rgba(255,255,255,0.88)', textDecoration: 'none', fontWeight: 600 }}>
                Contact
              </RouterLink>
              {user && (
                <RouterLink to="/user/orders" style={{ color: 'rgba(255,255,255,0.88)', textDecoration: 'none', fontWeight: 600 }}>
                  Order Tracking
                </RouterLink>
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Email Verification Reminder Banner (V033) */}
      <EmailVerificationBanner />

      {/* 2. Main E-Commerce Header Navigation */}
      <AppBar position="static" sx={{ backgroundColor: '#ffffff', color: 'text.primary', boxShadow: 'none', borderBottom: '1px solid var(--border-subtle)', px: { xs: 1.5, sm: 3, lg: 6 }, py: { xs: 1, md: 1.25 } }}>
        <Toolbar
          disableGutters
          sx={{
            display: 'flex',
            flexWrap: { xs: 'wrap', md: 'nowrap' },
            alignItems: 'center',
            justifyContent: 'space-between',
            rowGap: 1.25,
            columnGap: { xs: 1, sm: 2, md: 3 },
            maxWidth: 1320,
            mx: 'auto',
            width: '100%'
          }}
        >
          {/* Logo & Mobile Menu Toggle */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, order: 1, flexShrink: 0 }}>
            {isMobile && (
              <IconButton
                onClick={() => setDrawerOpen(true)}
                color="primary"
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                aria-controls="mobile-nav-drawer"
                sx={{ ml: -0.5 }}
              >
                <MenuIcon />
              </IconButton>
            )}
            <BrandLogo />
          </Box>

          {/* Search Bar with Live Autocomplete (wraps to Row 2 on mobile, centered on md+) */}
          <Box
            sx={{
              order: { xs: 3, md: 2 },
              width: { xs: '100%', md: 'auto' },
              flexGrow: { md: 1 },
              maxWidth: { md: 600 },
              position: 'relative',
              mx: { xs: 0, md: 2 }
            }}
          >
            <ClickAwayListener onClickAway={() => setShowSuggestions(false)}>
              <Box component="form" role="search" onSubmit={handleSearchSubmit} sx={{ display: 'flex', width: '100%', position: 'relative' }}>
                <Paper
                  elevation={0}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    border: '2px solid var(--color-primary-500)',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    bgcolor: '#ffffff',
                    height: 44,
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <InputBase
                    sx={{ ml: 1.75, flex: 1, fontSize: '1rem', color: 'text.primary', fontWeight: 500, minWidth: 0 }}
                    placeholder="Search part number, product, brand..."
                    value={searchVal}
                    onChange={handleSearchChange}
                    onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
                    slotProps={{ input: { 'aria-label': 'Search products by name, part number, or brand' } }}
                  />
                  {searchVal && (
                    <IconButton
                      size="small"
                      aria-label="Clear search query"
                      onClick={() => { setSearchVal(''); setSuggestions([]); setShowSuggestions(false); }}
                      sx={{ mr: 0.25 }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  )}
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    disableElevation
                    aria-label="Search catalog"
                    sx={{
                      height: '100%',
                      minHeight: 40,
                      borderRadius: 0,
                      px: { xs: 2, sm: 2.5 },
                      fontWeight: 800,
                      display: 'flex',
                      gap: 0.75,
                      flexShrink: 0,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <SearchIcon fontSize="small" />
                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Search</Box>
                  </Button>
                </Paper>

                {/* Autocomplete Dropdown */}
                {showSuggestions && (
                  <Paper
                    elevation={6}
                    sx={{
                      position: 'absolute',
                      top: 48,
                      left: 0,
                      right: 0,
                      zIndex: 1500,
                      borderRadius: 2,
                      border: '1px solid #D6E4EE',
                      maxHeight: 400,
                      overflowY: 'auto',
                      bgcolor: '#ffffff',
                    }}
                  >
                    {searching ? (
                      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                        <CircularProgress size={20} color="primary" />
                        <Typography variant="body2" color="text.secondary">Searching catalog...</Typography>
                      </Box>
                    ) : suggestions.length > 0 ? (
                      <List disablePadding>
                        <Box sx={{ px: 2, py: 1, bgcolor: '#EDF4FA', borderBottom: '1px solid #D6E4EE' }}>
                          <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'primary.main' }}>
                            Matching Products ({suggestions.length})
                          </Typography>
                        </Box>
                        {suggestions.map((item) => (
                          <ListItemButton
                            key={item.id || item._id}
                            onClick={() => handleSuggestionClick(item.id || item._id)}
                            sx={{ borderBottom: '1px solid #f0f4f8', py: 1.2, '&:hover': { bgcolor: '#EDF4FA' } }}
                          >
                            <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                                  {item.mpn || item.partNumber || item.sku || item.name}{item.name && (item.mpn || item.partNumber || item.sku) ? ` — ${item.name}` : ''}
                                </Typography>
                                {item.fromPriceScaled != null && (
                                  <Typography variant="body2" sx={{ fontWeight: 700, color: 'success.main' }}>
                                    {formatScaledPrice(item.fromPriceScaled, item.priceScale ?? 4, item.currency || currency || 'INR')}
                                  </Typography>
                                )}
                              </Box>
                              <Typography variant="caption" color="text.secondary" noWrap sx={{ mt: 0.3 }}>
                                {item.brand || item.manufacturer || 'Part'} • In Stock: {item.totalStock !== undefined ? item.totalStock : (item.stock || 0)} units
                              </Typography>
                            </Box>
                          </ListItemButton>
                        ))}
                      </List>
                    ) : searchVal.trim().length >= 2 && (
                      <Box sx={{ p: 2.5, textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                          No direct matches found for "<strong>{searchVal}</strong>".
                        </Typography>
                      </Box>
                    )}
                  </Paper>
                )}
              </Box>
            </ClickAwayListener>
          </Box>

          {/* Action Hub: Cart & Account */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.5 }, order: { xs: 2, md: 3 }, ml: { xs: 'auto', md: 0 }, flexShrink: 0 }}>

            <Tooltip title="Shopping Cart">
              <IconButton onClick={toggleCartDrawer} sx={{ color: 'primary.main' }} aria-label={`Open shopping cart with ${cartItemCount || 0} items`}>
                <Badge badgeContent={cartItemCount || 0} color="secondary">
                  <ShoppingCartIcon />
                </Badge>
              </IconButton>
            </Tooltip>

            <Divider orientation="vertical" flexItem sx={{ my: 1, mx: 0.5, display: { xs: 'none', md: 'block' } }} />

            {/* Account Dropdown */}
            {user ? (
              <>
                <Button
                  onClick={handleUserMenuClick}
                  endIcon={<KeyboardArrowDownIcon />}
                  aria-label="Open account menu"
                  sx={{ color: 'primary.main', fontWeight: 700, px: { xs: 1, sm: 1.5 }, border: '1px solid var(--border-subtle)', borderRadius: '10px', whiteSpace: 'nowrap', flexShrink: 0 }}
                >
                  <AccountCircleIcon sx={{ mr: { xs: 0, lg: 0.8 } }} />
                  <Box component="span" sx={{ display: { xs: 'none', lg: 'inline' }, maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.name || user.username || 'My Account'}
                  </Box>
                </Button>
                <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleUserMenuClose} slotProps={{ paper: { sx: { width: 220, mt: 1, borderRadius: 2 } } }}>
                  <Box sx={{ px: 2, py: 1 }}>
                    <Typography variant="caption" color="text.secondary">SIGNED IN AS</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main', wordBreak: 'break-word' }}>
                      {user.email}
                    </Typography>
                  </Box>
                  <Divider />
                  {isAdmin && (
                    <MenuItem component={RouterLink} to="/admin/dashboard" onClick={handleUserMenuClose} sx={{ fontWeight: 700, color: 'primary.main' }}>
                      <DashboardIcon sx={{ mr: 1.5, fontSize: 20 }} /> Admin Panel
                    </MenuItem>
                  )}
                  <MenuItem component={RouterLink} to="/user/dashboard" onClick={handleUserMenuClose}>
                    <PersonIcon sx={{ mr: 1.5, fontSize: 20 }} /> My Account Dashboard
                  </MenuItem>
                  <MenuItem component={RouterLink} to="/user/orders" onClick={handleUserMenuClose}>
                    <InventoryIcon sx={{ mr: 1.5, fontSize: 20 }} /> Order History
                  </MenuItem>
                  <Divider />
                  <MenuItem onClick={handleLogoutClick} sx={{ color: 'error.main', fontWeight: 600 }}>
                    <ExitToAppIcon sx={{ mr: 1.5, fontSize: 20 }} /> Sign Out
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Button
                component={RouterLink}
                to="/login"
                variant="contained"
                color="primary"
                sx={{
                  fontWeight: 800,
                  borderRadius: '10px',
                  px: { xs: 1.75, sm: 2.5 },
                  py: 0.75,
                  minHeight: 40,
                  whiteSpace: 'nowrap',
                  flexShrink: 0
                }}
              >
                Sign In
              </Button>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* 3. Modern Category & Navigation Bar */}
      <Box component="nav" aria-label="Primary navigation" sx={{ backgroundColor: 'primary.main', color: 'white', display: { xs: 'none', md: 'block' } }}>
        <Box sx={{ maxWidth: 1320, mx: 'auto', px: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
          
          <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
            <RouterLink to="/" aria-current={location.pathname === '/' ? 'page' : undefined} style={{ color: location.pathname === '/' ? '#8FB6D8' : 'white', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 700 }}>
              Home
            </RouterLink>
            <RouterLink to="/products" aria-current={location.pathname === '/products' ? 'page' : undefined} style={{ color: location.pathname === '/products' ? '#8FB6D8' : 'white', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 700 }}>
              All Products
            </RouterLink>
            <RouterLink to="/about" aria-current={location.pathname === '/about' ? 'page' : undefined} style={{ color: location.pathname === '/about' ? '#8FB6D8' : 'white', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600 }}>
              About Us
            </RouterLink>
            <RouterLink to="/contact" aria-current={location.pathname === '/contact' ? 'page' : undefined} style={{ color: location.pathname === '/contact' ? '#8FB6D8' : 'white', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600 }}>
              Contact Us
            </RouterLink>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <RouterLink to={user ? "/user/quotations" : "/login"} style={{ color: '#CFE3F1', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 700 }}>
              Request B2B Bulk Quote
            </RouterLink>
          </Box>
        </Box>
      </Box>

      {/* 4. Mobile Drawer Navigation */}
      <Drawer
        id="mobile-nav-drawer"
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        slotProps={{
          paper: { sx: { width: 'min(300px, 85vw)', bgcolor: '#ffffff' } }
        }}
      >
        <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <BrandLogo light variant="small" />
          <IconButton onClick={() => setDrawerOpen(false)} aria-label="Close navigation menu" sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />
        <List sx={{ pt: 1 }} component="nav" aria-label="Mobile navigation">
          <ListItemButton component={RouterLink} to="/" selected={location.pathname === '/'} onClick={() => setDrawerOpen(false)}>
            <ListItemText primary="Home" slotProps={{ primary: { fontWeight: 700 } }} />
          </ListItemButton>
          <ListItemButton component={RouterLink} to="/products" selected={location.pathname === '/products'} onClick={() => setDrawerOpen(false)}>
            <ListItemText primary="Shop Products" slotProps={{ primary: { fontWeight: 700 } }} />
          </ListItemButton>
          <ListItemButton component={RouterLink} to="/about" selected={location.pathname === '/about'} onClick={() => setDrawerOpen(false)}>
            <ListItemText primary="About Us" slotProps={{ primary: { fontWeight: 700 } }} />
          </ListItemButton>
          <ListItemButton component={RouterLink} to="/contact" selected={location.pathname === '/contact'} onClick={() => setDrawerOpen(false)}>
            <ListItemText primary="Contact Us" slotProps={{ primary: { fontWeight: 700 } }} />
          </ListItemButton>
          <ListItemButton component={RouterLink} to={user ? "/user/quotations" : "/login"} onClick={() => setDrawerOpen(false)}>
            <ListItemText primary="Request B2B Quote" slotProps={{ primary: { fontWeight: 700, color: 'primary.main' } }} />
          </ListItemButton>
          <Divider sx={{ my: 1 }} />
          {user ? (
            <>
              <ListItemButton component={RouterLink} to="/user/dashboard" onClick={() => setDrawerOpen(false)}>
                <ListItemText primary="My Account" slotProps={{ primary: { fontWeight: 600 } }} />
              </ListItemButton>
              <ListItemButton component={RouterLink} to="/user/orders" onClick={() => setDrawerOpen(false)}>
                <ListItemText primary="Order History" slotProps={{ primary: { fontWeight: 600 } }} />
              </ListItemButton>
            </>
          ) : (
            <ListItemButton component={RouterLink} to="/login" onClick={() => setDrawerOpen(false)}>
              <ListItemText primary="Sign In / Register" slotProps={{ primary: { fontWeight: 700, color: 'primary.main' } }} />
            </ListItemButton>
          )}
        </List>
      </Drawer>

      <CartDrawer />
    </Box>
  );
};

export default Header;
