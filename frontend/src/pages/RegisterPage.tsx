import { Button, Card, Form, Input, Space, Typography, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import { register } from "../api/services";

const schema = z
  .object({
    name: z.string().min(2, "姓名至少2个字"),
    email: z.string().email("请输入正确邮箱").optional().or(z.literal("")),
    phone: z.string().regex(/^1\d{10}$/, "请输入11位手机号").optional().or(z.literal("")),
    password: z.string().min(6, "密码至少6位"),
    confirmPassword: z.string().min(6, "确认密码至少6位"),
  })
  .refine((value) => value.email || value.phone, {
    message: "邮箱和手机号至少填写一项",
    path: ["email"],
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "两次密码不一致",
    path: ["confirmPassword"],
  });

export function RegisterPage() {
  const navigate = useNavigate();

  const onFinish = async (values: { name: string; email?: string; phone?: string; password: string; confirmPassword: string }) => {
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      message.error(parsed.error.issues[0]?.message ?? "表单校验失败");
      return;
    }

    await register(
      parsed.data.name,
      parsed.data.email || undefined,
      parsed.data.phone || undefined,
      parsed.data.password,
    );
    message.success("注册成功，请登录");
    navigate("/login");
  };

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 16 }}>
      <section style={{ width: "min(520px, 100%)" }}>
        <Card className="glass-card" bordered={false}>
          <Space direction="vertical" size="large" style={{ width: "100%" }}>
            <Typography.Title level={3} style={{ margin: 0 }}>
              注册账号
            </Typography.Title>
            <Form layout="vertical" onFinish={onFinish}>
              <Form.Item label="姓名" name="name" rules={[{ required: true, message: "请输入姓名" }]}>
                <Input placeholder="请输入真实姓名" />
              </Form.Item>
              <Form.Item label="邮箱" name="email">
                <Input placeholder="例如：user@example.com（可选）" />
              </Form.Item>
              <Form.Item label="手机号" name="phone">
                <Input placeholder="例如：13800138000（可选）" />
              </Form.Item>
              <Form.Item label="密码" name="password" rules={[{ required: true, message: "请输入密码" }]}>
                <Input.Password placeholder="请输入密码" />
              </Form.Item>
              <Form.Item label="确认密码" name="confirmPassword" rules={[{ required: true, message: "请再次输入密码" }]}>
                <Input.Password placeholder="请再次输入密码" />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" block>
                  注册并前往登录
                </Button>
              </Form.Item>
            </Form>
            <Typography.Text>
              已有账号？<Link to="/login">返回登录</Link>
            </Typography.Text>
          </Space>
        </Card>
      </section>
    </main>
  );
}
