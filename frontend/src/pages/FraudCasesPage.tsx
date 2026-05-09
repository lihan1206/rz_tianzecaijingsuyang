import { Card, Skeleton, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useEffect, useState } from "react";

import { FraudCase, fetchFraudCases } from "../api/services";

export function FraudCasesPage() {
  const [loading, setLoading] = useState(true);
  const [list, setList] = useState<FraudCase[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchFraudCases();
        setList(data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const columns: ColumnsType<FraudCase> = [
    { title: "案例", dataIndex: "title" },
    { title: "类型", dataIndex: "scam_type", render: (value) => <Tag color="red">{value}</Tag> },
    { title: "损失金额", dataIndex: "loss_amount", render: (value) => `¥${Number(value).toLocaleString("zh-CN")}` },
    { title: "防范提醒", dataIndex: "warning" },
  ];

  if (loading) {
    return <Skeleton active paragraph={{ rows: 8 }} className="glass-card" />;
  }

  return (
    <section>
      <Card className="glass-card" bordered={false} title="防骗案例">
        <Typography.Paragraph type="secondary">以下案例用于提升识骗能力，遇到类似场景请立即停止转账并联系官方渠道核验。</Typography.Paragraph>
        <Table rowKey="id" columns={columns} dataSource={list} pagination={{ pageSize: 6 }} />
      </Card>
    </section>
  );
}
