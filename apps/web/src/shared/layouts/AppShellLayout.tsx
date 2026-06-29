import LogoutIcon from "@mui/icons-material/Logout";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import SpaceDashboardOutlinedIcon from "@mui/icons-material/SpaceDashboardOutlined";
import { AppBar, Box, Button, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from "@mui/material";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/hooks/useAuth";

const navigation = [
  { label: "Dashboard", path: "/", icon: <SpaceDashboardOutlinedIcon /> },
  { label: "Customers", path: "/customers", icon: <PeopleAltIcon /> },
  { label: "AI Assistant", path: "/ai-assistant", icon: <AutoAwesomeIcon /> }
];

export function AppShellLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { auth, clearSession } = useAuth();

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Drawer
        variant="permanent"
        PaperProps={{ sx: { width: 240, boxSizing: "border-box" } }}
      >
        <Toolbar>
          <Typography variant="h6" color="primary.main">
            FinBridge
          </Typography>
        </Toolbar>
        <List>
          {navigation.map((item) => (
            <ListItemButton
              key={item.path}
              selected={item.path === "/" ? location.pathname === "/" : location.pathname.startsWith(item.path)}
              onClick={() => navigate(item.path)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>
      <Box sx={{ flex: 1, ml: "240px" }}>
        <AppBar position="sticky" color="inherit" elevation={0}>
          <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Tenant
              </Typography>
              <Typography variant="body1">{auth.tenant?.name ?? "Unknown tenant"}</Typography>
            </Box>
            <Button startIcon={<LogoutIcon />} onClick={() => clearSession()}>
              Logout
            </Button>
          </Toolbar>
        </AppBar>
        <Box sx={{ p: 4 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
