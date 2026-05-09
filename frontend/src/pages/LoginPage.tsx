import { Button, Card, Form, Input, Space, Typography, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import { login, me } from "../api/services";
import { useAuthStore } from "../store/auth";

const schema = z.object({
  account: z.string().min(3, "请输入邮箱或手机号"),
  password: z.string().min(6, "密码至少6位"),
});

export function LoginPage() {
  const navigate = useNavigate();
  const { setToken, setProfile } = useAuthStore();

  const onFinish = async (values: { account: string; password: string }) => {
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      message.error(parsed.error.issues[0]?.message ?? "表单校验失败");
      return;
    }

    const result = await login(parsed.data.account, parsed.data.password);
    setToken(result.access_token);
    const profile = await me();
    setProfile(profile);
    navigate("/dashboard");
  };

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 16 }}>
      <section style={{ width: "min(520px, 100%)" }}>
        <Card className="glass-card" bordered={false}>
          <Space direction="vertical" size="large" style={{ width: "100%" }}>
            <Typography.Title level={3} style={{ margin: 0 }}>
              欢迎使用天择财经素养测评系统
            </Typography.Title>
            <Typography.Text type="secondary">请输入账号信息开始测评</Typography.Text>
            <Form layout="vertical" onFinish={onFinish}>
              <Form.Item label="邮箱或手机号" name="account" rules={[{ required: true, message: "请输入邮箱或手机号" }]}>
                <Input placeholder="例如：user@example.com / 13800138000" />
              </Form.Item>
              <Form.Item label="密码" name="password" rules={[{ required: true, message: "请输入密码" }]}>
                <Input.Password placeholder="请输入密码" />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" block>
                  登录
                </Button>
              </Form.Item>
            </Form>
            <Typography.Text>
              还没有账号？<Link to="/register">立即注册</Link>
            </Typography.Text>
          </Space>
        </Card>
      </section>
    </main>
  );
}
