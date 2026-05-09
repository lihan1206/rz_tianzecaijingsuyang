import { Card, Col, Progress, Row, Skeleton, Space, Typography } from "antd";
import { useEffect, useState } from "react";

import { BudgetPlan, fetchBudgetPlans } from "../api/services";

export function BudgetPlansPage() {
  const [loading, setLoading] = useState(true);
  const [list, setList] = useState<BudgetPlan[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchBudgetPlans();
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
      <Card className="glass-card" bordered={false} title="预算方案">
        <Row gutter={[16, 16]}>
          {list.map((item) => (
            <Col xs={24} md={12} lg={8} key={item.id}>
              <Card hoverable>
                <Space direction="vertical" size="small" style={{ width: "100%" }}>
                  <Typography.Title level={5} style={{ margin: 0 }}>
                    {item.name}
                  </Typography.Title>
                  <Typography.Text type="secondary">适用收入：{item.income_range}</Typography.Text>
                  <Progress percent={item.consume_ratio} strokeColor="#1677ff" format={() => `消费 ${item.consume_ratio}%`} />
                  <Progress percent={item.saving_ratio} strokeColor="#52c41a" format={() => `储蓄 ${item.saving_ratio}%`} />
                  <Progress percent={item.invest_ratio} strokeColor="#faad14" format={() => `投资 ${item.invest_ratio}%`} />
                  <Typography.Text>{item.note}</Typography.Text>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>
    </section>
  );
}
