import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Radio,
  Row,
  Skeleton,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";

import {
  AdminQuestionForm,
  BudgetPlan,
  FraudCase,
  LearningResource,
  adminCreateBudgetPlan,
  adminCreateFraudCase,
  adminCreateQuestion,
  adminCreateResource,
  adminDeleteBudgetPlan,
  adminDeleteFraudCase,
  adminDeleteQuestion,
  adminDeleteResource,
  adminGetStats,
  adminListBudgetPlans,
  adminListFraudCases,
  adminListQuestions,
  adminListResources,
  adminUpdateBudgetPlan,
  adminUpdateFraudCase,
  adminUpdateQuestion,
  adminUpdateResource,
} from "../api/services";

const optionSchema = z.object({
  content: z.string().min(1, "选项内容不能为空"),
  sort_order: z.number().int().min(0),
  is_correct: z.boolean(),
});

const questionSchema = z
  .object({
    title: z.string().min(2, "题目至少2个字"),
    category: z.string().min(2, "分类至少2个字"),
    options: z.array(optionSchema).min(2, "至少需要2个选项"),
  })
  .refine((value) => value.options.filter((item) => item.is_correct).length === 1, {
    message: "必须且只能选择一个正确答案",
    path: ["options"],
  });

interface QuestionRow {
  id: number;
  title: string;
  category: string;
  options: Array<{ id: number; content: string; sort_order: number; is_correct?: boolean }>;
}

const defaultOptions = [
  { content: "", sort_order: 0 },
  { content: "", sort_order: 1 },
  { content: "", sort_order: 2 },
  { content: "", sort_order: 3 },
];

export function AdminQuestionsPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ user_count: 0, attempt_count: 0, question_count: 0, avg_accuracy_rate: 0 });

  const [questionData, setQuestionData] = useState<QuestionRow[]>([]);
  const [resourceData, setResourceData] = useState<LearningResource[]>([]);
  const [fraudData, setFraudData] = useState<FraudCase[]>([]);
  const [budgetData, setBudgetData] = useState<BudgetPlan[]>([]);

  const [questionEditing, setQuestionEditing] = useState<QuestionRow | null>(null);
  const [questionOpen, setQuestionOpen] = useState(false);
  const [questionSaving, setQuestionSaving] = useState(false);
  const [questionForm] = Form.useForm();

  const [resourceEditing, setResourceEditing] = useState<LearningResource | null>(null);
  const [resourceOpen, setResourceOpen] = useState(false);
  const [resourceSaving, setResourceSaving] = useState(false);
  const [resourceForm] = Form.useForm();

  const [fraudEditing, setFraudEditing] = useState<FraudCase | null>(null);
  const [fraudOpen, setFraudOpen] = useState(false);
  const [fraudSaving, setFraudSaving] = useState(false);
  const [fraudForm] = Form.useForm();

  const [budgetEditing, setBudgetEditing] = useState<BudgetPlan | null>(null);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [budgetSaving, setBudgetSaving] = useState(false);
  const [budgetForm] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [
        statsData,
        questions,
        resources,
        fraudCases,
        budgetPlans,
      ] = await Promise.all([
        adminGetStats(),
        adminListQuestions(),
        adminListResources(),
        adminListFraudCases(),
        adminListBudgetPlans(),
      ]);
      setStats(statsData);
      setQuestionData(questions);
      setResourceData(resources);
      setFraudData(fraudCases);
      setBudgetData(budgetPlans);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const questionColumns: ColumnsType<QuestionRow> = useMemo(
    () => [
      { title: "ID", dataIndex: "id", width: 80 },
      { title: "分类", dataIndex: "category", width: 140, render: (value) => <Tag>{value}</Tag> },
      { title: "题目", dataIndex: "title" },
      {
        title: "操作",
        width: 180,
        render: (_, record) => (
          <Space>
            <Button
              icon={<EditOutlined />}
              onClick={() => {
                const correctIndex = record.options.findIndex((option) => option.is_correct);
                setQuestionEditing(record);
                questionForm.setFieldsValue({
                  title: record.title,
                  category: record.category,
                  correctIndex: correctIndex >= 0 ? correctIndex : 0,
                  options: record.options.map((option, index) => ({ content: option.content, sort_order: option.sort_order ?? index })),
                });
                setQuestionOpen(true);
              }}
            >
              编辑
            </Button>
            <Popconfirm
              title="确认删除该题目吗？"
              description="删除后将无法恢复，该题在后续测评中不会出现。"
              okText="确认删除"
              cancelText="取消"
              onConfirm={async () => {
                await adminDeleteQuestion(record.id);
                message.success("题目已删除");
                await load();
              }}
            >
              <Button danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [questionForm],
  );

  const resourceColumns: ColumnsType<LearningResource> = [
    { title: "标题", dataIndex: "title" },
    { title: "类型", dataIndex: "resource_type", render: (v) => <Tag color="blue">{v}</Tag> },
    { title: "级别", dataIndex: "level", render: (v) => <Tag color="gold">{v}</Tag> },
    { title: "链接", dataIndex: "url", render: (v) => <Typography.Text copyable>{v}</Typography.Text> },
    {
      title: "操作",
      width: 180,
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => { setResourceEditing(record); resourceForm.setFieldsValue(record); setResourceOpen(true); }}>
            编辑
          </Button>
          <Popconfirm title="确认删除该学习资源吗？" okText="确认删除" cancelText="取消" onConfirm={async () => { await adminDeleteResource(record.id); message.success("学习资源已删除"); await load(); }}>
            <Button danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const fraudColumns: ColumnsType<FraudCase> = [
    { title: "案例", dataIndex: "title" },
    { title: "诈骗类型", dataIndex: "scam_type", render: (v) => <Tag color="red">{v}</Tag> },
    { title: "损失金额", dataIndex: "loss_amount", render: (v) => `¥${Number(v).toLocaleString("zh-CN")}` },
    {
      title: "操作",
      width: 180,
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => { setFraudEditing(record); fraudForm.setFieldsValue(record); setFraudOpen(true); }}>
            编辑
          </Button>
          <Popconfirm title="确认删除该防骗案例吗？" okText="确认删除" cancelText="取消" onConfirm={async () => { await adminDeleteFraudCase(record.id); message.success("防骗案例已删除"); await load(); }}>
            <Button danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const budgetColumns: ColumnsType<BudgetPlan> = [
    { title: "方案名", dataIndex: "name" },
    { title: "收入范围", dataIndex: "income_range" },
    { title: "储蓄", dataIndex: "saving_ratio", render: (v) => `${v}%` },
    { title: "投资", dataIndex: "invest_ratio", render: (v) => `${v}%` },
    { title: "消费", dataIndex: "consume_ratio", render: (v) => `${v}%` },
    {
      title: "操作",
      width: 180,
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => { setBudgetEditing(record); budgetForm.setFieldsValue(record); setBudgetOpen(true); }}>
            编辑
          </Button>
          <Popconfirm title="确认删除该预算方案吗？" okText="确认删除" cancelText="取消" onConfirm={async () => { await adminDeleteBudgetPlan(record.id); message.success("预算方案已删除"); await load(); }}>
            <Button danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const openQuestionCreate = () => {
    setQuestionEditing(null);
    questionForm.setFieldsValue({ title: "", category: "基础知识", correctIndex: 0, options: defaultOptions });
    setQuestionOpen(true);
  };

  const saveQuestion = async () => {
    const raw = await questionForm.validateFields();
    const payload: AdminQuestionForm = {
      title: raw.title,
      category: raw.category,
      options: raw.options.map((item: { content: string; sort_order?: number }, index: number) => ({
        content: item.content,
        sort_order: item.sort_order ?? index,
        is_correct: index === raw.correctIndex,
      })),
    };
    const checked = questionSchema.safeParse(payload);
    if (!checked.success) {
      message.error(checked.error.issues[0]?.message ?? "表单不合法");
      return;
    }

    setQuestionSaving(true);
    try {
      if (questionEditing) {
        await adminUpdateQuestion(questionEditing.id, checked.data);
        message.success("题目已更新");
      } else {
        await adminCreateQuestion(checked.data);
        message.success("题目已新增");
      }
      setQuestionOpen(false);
      await load();
    } finally {
      setQuestionSaving(false);
    }
  };

  const saveResource = async () => {
    const values = await resourceForm.validateFields();
    setResourceSaving(true);
    try {
      if (resourceEditing) {
        await adminUpdateResource(resourceEditing.id, values);
        message.success("学习资源已更新");
      } else {
        await adminCreateResource(values);
        message.success("学习资源已新增");
      }
      setResourceOpen(false);
      await load();
    } finally {
      setResourceSaving(false);
    }
  };

  const saveFraudCase = async () => {
    const values = await fraudForm.validateFields();
    setFraudSaving(true);
    try {
      if (fraudEditing) {
        await adminUpdateFraudCase(fraudEditing.id, values);
        message.success("防骗案例已更新");
      } else {
        await adminCreateFraudCase(values);
        message.success("防骗案例已新增");
      }
      setFraudOpen(false);
      await load();
    } finally {
      setFraudSaving(false);
    }
  };

  const saveBudgetPlan = async () => {
    const values = await budgetForm.validateFields();
    setBudgetSaving(true);
    try {
      if (budgetEditing) {
        await adminUpdateBudgetPlan(budgetEditing.id, values);
        message.success("预算方案已更新");
      } else {
        await adminCreateBudgetPlan(values);
        message.success("预算方案已新增");
      }
      setBudgetOpen(false);
      await load();
    } finally {
      setBudgetSaving(false);
    }
  };

  if (loading) {
    return <Skeleton active paragraph={{ rows: 8 }} className="glass-card" />;
  }

  return (
    <section>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} lg={6}><Card className="glass-card" bordered={false}><Statistic title="注册用户数" value={stats.user_count} /></Card></Col>
        <Col xs={24} sm={12} lg={6}><Card className="glass-card" bordered={false}><Statistic title="测评提交次数" value={stats.attempt_count} /></Card></Col>
        <Col xs={24} sm={12} lg={6}><Card className="glass-card" bordered={false}><Statistic title="题库题目数" value={stats.question_count} /></Card></Col>
        <Col xs={24} sm={12} lg={6}><Card className="glass-card" bordered={false}><Statistic title="平均正确率" value={stats.avg_accuracy_rate} suffix="%" precision={2} /></Card></Col>
      </Row>

      <Card className="glass-card" bordered={false} title="内容管理台">
        <Tabs
          items={[
            {
              key: "question",
              label: "题库管理",
              children: (
                <>
                  <Space style={{ marginBottom: 12 }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={openQuestionCreate}>新增题目</Button>
                  </Space>
                  <Table rowKey="id" columns={questionColumns} dataSource={questionData} pagination={{ pageSize: 8 }} />
                </>
              ),
            },
            {
              key: "resource",
              label: "学习资源",
              children: (
                <>
                  <Space style={{ marginBottom: 12 }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => { setResourceEditing(null); resourceForm.resetFields(); setResourceOpen(true); }}>新增资源</Button>
                  </Space>
                  <Table rowKey="id" columns={resourceColumns} dataSource={resourceData} pagination={{ pageSize: 8 }} />
                </>
              ),
            },
            {
              key: "fraud",
              label: "防骗案例",
              children: (
                <>
                  <Space style={{ marginBottom: 12 }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => { setFraudEditing(null); fraudForm.resetFields(); setFraudOpen(true); }}>新增案例</Button>
                  </Space>
                  <Table rowKey="id" columns={fraudColumns} dataSource={fraudData} pagination={{ pageSize: 8 }} />
                </>
              ),
            },
            {
              key: "budget",
              label: "预算方案",
              children: (
                <>
                  <Space style={{ marginBottom: 12 }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => { setBudgetEditing(null); budgetForm.resetFields(); setBudgetOpen(true); }}>新增方案</Button>
                  </Space>
                  <Table rowKey="id" columns={budgetColumns} dataSource={budgetData} pagination={{ pageSize: 8 }} />
                </>
              ),
            },
          ]}
        />
      </Card>

      <Modal title={questionEditing ? "编辑题目" : "新增题目"} open={questionOpen} onCancel={() => setQuestionOpen(false)} onOk={saveQuestion} confirmLoading={questionSaving} okText="保存" cancelText="取消" width={720}>
        <Form form={questionForm} layout="vertical">
          <Form.Item label="分类" name="category" rules={[{ required: true, message: "请输入分类" }]}><Input /></Form.Item>
          <Form.Item label="题目" name="title" rules={[{ required: true, message: "请输入题目" }]}><Input.TextArea rows={2} /></Form.Item>
          <Form.Item label="正确答案" name="correctIndex" rules={[{ required: true, message: "请选择正确答案" }]}>
            <Radio.Group><Space wrap><Radio value={0}>选项A</Radio><Radio value={1}>选项B</Radio><Radio value={2}>选项C</Radio><Radio value={3}>选项D</Radio></Space></Radio.Group>
          </Form.Item>
          {[0, 1, 2, 3].map((index) => (
            <Form.Item key={index} label={`选项${String.fromCharCode(65 + index)}`} name={["options", index, "content"]} rules={[{ required: true, message: "请输入选项内容" }]}>
              <Input />
            </Form.Item>
          ))}
        </Form>
      </Modal>

      <Modal title={resourceEditing ? "编辑学习资源" : "新增学习资源"} open={resourceOpen} onCancel={() => setResourceOpen(false)} onOk={saveResource} confirmLoading={resourceSaving} okText="保存" cancelText="取消">
        <Form form={resourceForm} layout="vertical">
          <Form.Item label="标题" name="title" rules={[{ required: true, message: "请输入标题" }]}><Input /></Form.Item>
          <Form.Item label="类型" name="resource_type" rules={[{ required: true, message: "请输入类型" }]}><Input placeholder="文章/视频/模板" /></Form.Item>
          <Form.Item label="级别" name="level" rules={[{ required: true, message: "请输入级别" }]}><Input placeholder="初级/中级/高级" /></Form.Item>
          <Form.Item label="描述" name="description" rules={[{ required: true, message: "请输入描述" }]}><Input.TextArea rows={3} /></Form.Item>
          <Form.Item label="链接" name="url" rules={[{ required: true, message: "请输入链接" }]}><Input /></Form.Item>
        </Form>
      </Modal>

      <Modal title={fraudEditing ? "编辑防骗案例" : "新增防骗案例"} open={fraudOpen} onCancel={() => setFraudOpen(false)} onOk={saveFraudCase} confirmLoading={fraudSaving} okText="保存" cancelText="取消">
        <Form form={fraudForm} layout="vertical">
          <Form.Item label="案例标题" name="title" rules={[{ required: true, message: "请输入标题" }]}><Input /></Form.Item>
          <Form.Item label="诈骗类型" name="scam_type" rules={[{ required: true, message: "请输入诈骗类型" }]}><Input /></Form.Item>
          <Form.Item label="损失金额" name="loss_amount" rules={[{ required: true, message: "请输入损失金额" }]}><InputNumber min={0} style={{ width: "100%" }} /></Form.Item>
          <Form.Item label="防范提醒" name="warning" rules={[{ required: true, message: "请输入防范提醒" }]}><Input.TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>

      <Modal title={budgetEditing ? "编辑预算方案" : "新增预算方案"} open={budgetOpen} onCancel={() => setBudgetOpen(false)} onOk={saveBudgetPlan} confirmLoading={budgetSaving} okText="保存" cancelText="取消">
        <Form form={budgetForm} layout="vertical">
          <Form.Item label="方案名" name="name" rules={[{ required: true, message: "请输入方案名" }]}><Input /></Form.Item>
          <Form.Item label="收入范围" name="income_range" rules={[{ required: true, message: "请输入收入范围" }]}><Input /></Form.Item>
          <Form.Item label="储蓄比例(%)" name="saving_ratio" rules={[{ required: true, message: "请输入储蓄比例" }]}><InputNumber min={0} max={100} style={{ width: "100%" }} /></Form.Item>
          <Form.Item label="投资比例(%)" name="invest_ratio" rules={[{ required: true, message: "请输入投资比例" }]}><InputNumber min={0} max={100} style={{ width: "100%" }} /></Form.Item>
          <Form.Item label="消费比例(%)" name="consume_ratio" rules={[{ required: true, message: "请输入消费比例" }]}><InputNumber min={0} max={100} style={{ width: "100%" }} /></Form.Item>
          <Form.Item label="备注" name="note" rules={[{ required: true, message: "请输入备注" }]}><Input.TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>
    </section>
  );
}
