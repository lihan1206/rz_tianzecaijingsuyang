import { Spin } from "antd";
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

import { me } from "../api/services";
import { useAuthStore } from "../store/auth";

export function ProtectedRoute() {
  const token = useAuthStore((state) => state.token);
  const profile = useAuthStore((state) => state.profile);
  const setProfile = useAuthStore((state) => state.setProfile);
  const logout = useAuthStore((state) => state.logout);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const bootstrap = async () => {
      if (!token || profile) {
        return;
      }
      setLoading(true);
      try {
        const current = await me();
        setProfile(current);
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, [token, profile, setProfile, logout]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return <Spin fullscreen tip="正在恢复登录状态..." />;
  }

  return <Outlet />;
}

export function AdminRoute() {
  const profile = useAuthStore((state) => state.profile);
  if (!profile) {
    return <Spin fullscreen tip="正在加载管理员权限..." />;
  }
  return profile.is_admin ? <Outlet /> : <Navigate to="/dashboard" replace />;
}
