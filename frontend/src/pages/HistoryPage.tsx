import { Card, Empty, List, Skeleton, Space, Tag, Typography } from "antd";
import { useEffect, useState } from "react";

import { Attempt, fetchHistory } from "../api/services";

export function HistoryPage() {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<Attempt[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchHistory();
      setRecords(data);
      setLoading(false);
    };

    load();
  }, []);

  if (loading) {
    return <Skeleton active paragraph={{ rows: 6 }} className="glass-card" />;
  }

  return (
    <section>
      <Card className="glass-card" bordered={false} title="历史测评记录">
        {records.length === 0 ? (
          <Empty description="你还没有历史记录，先去完成一次测评吧" />
        ) : (
          <List
            dataSource={records}
            renderItem={(item) => (
              <List.Item>
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Space>
                    <Tag color="blue">得分 {item.score}/{item.total}</Tag>
                    <Tag color="gold">等级 {item.level}</Tag>
                    <Typography.Text type="secondary">{new Date(item.created_at).toLocaleString("zh-CN")}</Typography.Text>
                  </Space>
                  <Typography.Text>{item.suggestion}</Typography.Text>
                </Space>
              </List.Item>
            )}
          />
        )}
      </Card>
    </section>
  );
}
