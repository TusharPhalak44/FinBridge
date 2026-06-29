import { createBrowserRouter } from "react-router-dom";
import { AiAssistantPage } from "../features/ai-assistant/pages/AiAssistantPage";
import { DashboardPage } from "../features/dashboard/pages/DashboardPage";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { CustomerDetailPage } from "../features/customers/pages/CustomerDetailPage";
import { CustomersPage } from "../features/customers/pages/CustomersPage";
import { ProtectedRoute } from "../shared/components/ProtectedRoute";
import { AppShellLayout } from "../shared/layouts/AppShellLayout";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppShellLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardPage />
      },
      {
        path: "customers",
        element: <CustomersPage />
      },
      {
        path: "customers/:customerId",
        element: <CustomerDetailPage />
      },
      {
        path: "ai-assistant",
        element: <AiAssistantPage />
      }
    ]
  }
]);
