import { App, ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN";
import { RouterProvider, createBrowserRouter } from "react-router-dom";

import { AppShell } from "./components/AppShell";
import { AdminRoute, ProtectedRoute } from "./components/RouteGuard";
import { AdminQuestionsPage } from "./pages/AdminQuestionsPage";
import { BudgetPlansPage } from "./pages/BudgetPlansPage";
import { DashboardPage } from "./pages/DashboardPage";
import { FraudCasesPage } from "./pages/FraudCasesPage";
import { HistoryPage } from "./pages/HistoryPage";
import { LearningResourcesPage } from "./pages/LearningResourcesPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";

const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: (
          <AppShell>
            <DashboardPage />
          </AppShell>
        ),
      },
      {
        path: "/dashboard",
        element: (
          <AppShell>
            <DashboardPage />
          </AppShell>
        ),
      },
      {
        path: "/history",
        element: (
          <AppShell>
            <HistoryPage />
          </AppShell>
        ),
      },
      {
        path: "/learning-resources",
        element: (
          <AppShell>
            <LearningResourcesPage />
          </AppShell>
        ),
      },
      {
        path: "/fraud-cases",
        element: (
          <AppShell>
            <FraudCasesPage />
          </AppShell>
        ),
      },
      {
        path: "/budget-plans",
        element: (
          <AppShell>
            <BudgetPlansPage />
          </AppShell>
        ),
      },
      {
        element: <AdminRoute />,
        children: [
          {
            path: "/admin/questions",
            element: (
              <AppShell>
                <AdminQuestionsPage />
              </AppShell>
            ),
          },
        ],
      },
    ],
  },
]);

export default function RootApp() {
  return (
    <ConfigProvider locale={zhCN}>
      <App>
        <RouterProvider router={router} />
      </App>
    </ConfigProvider>
  );
}
