import { Card, Col, Row, Skeleton, Space, Tag, Typography } from "antd";
import { useEffect, useState } from "react";

import { LearningResource, fetchLearningResources } from "../api/services";

export function LearningResourcesPage() {
  const [loading, setLoading] = useState(true);
  const [list, setList] = useState<LearningResource[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchLearningResources();
        setList(data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <Skeleton active paragraph={{ rows: 8 }} className="glass-card" />;
  }

  return (
    <section>
      <Card className="glass-card" bordered={false} title="学习资源">
        <Row gutter={[16, 16]}>
          {list.map((item) => (
            <Col xs={24} md={12} lg={8} key={item.id}>
              <Card hoverable>
                <Space direction="vertical" size="small" style={{ width: "100%" }}>
                  <Space>
                    <Tag color="blue">{item.resource_type}</Tag>
                    <Tag color="gold">{item.level}</Tag>
                  </Space>
                  <Typography.Title level={5} style={{ margin: 0 }}>
                    {item.title}
                  </Typography.Title>
                  <Typography.Text type="secondary">{item.description}</Typography.Text>
                  <a href={item.url} target="_blank" rel="noreferrer">
                    查看资源
                  </a>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>
    </section>
  );
}
