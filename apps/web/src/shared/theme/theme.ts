import { createTheme } from "@mui/material/styles";

export const appTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#12324A"
    },
    secondary: {
      main: "#1F7A8C"
    },
    background: {
      default: "#F7F9FB",
      paper: "#FFFFFF"
    }
  },
  typography: {
    fontFamily: "Inter, Segoe UI, Arial, sans-serif"
  },
  shape: {
    borderRadius: 8
  }
});
