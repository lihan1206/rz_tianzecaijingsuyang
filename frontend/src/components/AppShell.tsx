import { BookOutlined, CalculatorOutlined, HistoryOutlined, ReadOutlined, SafetyCertificateOutlined } from "@ant-design/icons";
import { Layout, Menu, Space, Typography } from "antd";
import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuthStore } from "../store/auth";

const { Header, Content, Footer, Sider } = Layout;

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, logout } = useAuthStore();

  const items = [
    { key: "/dashboard", icon: <BookOutlined />, label: <Link to="/dashboard">在线测评</Link> },
    { key: "/history", icon: <HistoryOutlined />, label: <Link to="/history">历史记录</Link> },
    { key: "/learning-resources", icon: <ReadOutlined />, label: <Link to="/learning-resources">学习资源</Link> },
    { key: "/fraud-cases", icon: <SafetyCertificateOutlined />, label: <Link to="/fraud-cases">防骗案例</Link> },
    { key: "/budget-plans", icon: <CalculatorOutlined />, label: <Link to="/budget-plans">预算方案</Link> },
  ];

  if (profile?.is_admin) {
    items.push({ key: "/admin/questions", icon: <BookOutlined />, label: <Link to="/admin/questions">题库与统计</Link> });
  }

  const selected = items.some((item) => item.key === location.pathname) ? location.pathname : "/dashboard";

  return (
    <Layout style={{ minHeight: "100vh", background: "transparent" }}>
      <Sider
        width={240}
        breakpoint="lg"
        collapsedWidth={72}
        theme="light"
        style={{ borderRight: "1px solid #f0f0f0", background: "rgba(255,255,255,0.9)" }}
      >
        <div style={{ padding: 18 }}>
          <Typography.Title level={5} style={{ margin: 0 }}>
            天择财经素养测评系统
          </Typography.Title>
        </div>
        <Menu mode="inline" selectedKeys={[selected]} items={items} style={{ borderRight: 0 }} />
      </Sider>

      <Layout>
        <Header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 10,
            background: "rgba(255,255,255,0.88)",
            backdropFilter: "blur(8px)",
            borderBottom: "1px solid #f5f5f5",
          }}
        >
          <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: "100%" }}>
            <Typography.Text strong>财经素养在线测评平台</Typography.Text>
            <Space>
              <Typography.Text>{profile?.name}</Typography.Text>
              <Typography.Text type="secondary">{profile?.email || profile?.phone}</Typography.Text>
              <Typography.Link
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                退出登录
              </Typography.Link>
            </Space>
          </header>
        </Header>

        <main>
          <Content style={{ padding: "20px 16px" }}>{children}</Content>
        </main>
        <Footer style={{ textAlign: "center", background: "transparent" }}>面向普通用户的财经素养评估与提升平台</Footer>
      </Layout>
    </Layout>
  );
}
