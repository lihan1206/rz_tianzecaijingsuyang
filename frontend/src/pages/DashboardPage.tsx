import { Button, Card, Divider, Radio, Skeleton, Space, Statistic, Typography } from "antd";
import { useEffect, useMemo, useState } from "react";

import { fetchQuestions, me, submitQuiz } from "../api/services";
import { useAuthStore } from "../store/auth";

interface ResultState {
  score: number;
  total: number;
  level: string;
  suggestion: string;
}

export function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [questions, setQuestions] = useState<Array<{ id: number; title: string; category: string; options: Array<{ id: number; content: string }> }>>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<ResultState | null>(null);
  const setProfile = useAuthStore((state) => state.setProfile);

  useEffect(() => {
    const bootstrap = async () => {
      setLoading(true);
      try {
        const [profile, questionList] = await Promise.all([me(), fetchQuestions()]);
        setProfile(profile);
        setQuestions(questionList);
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, [setProfile]);

  const isComplete = useMemo(() => questions.length > 0 && Object.keys(answers).length === questions.length, [answers, questions.length]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = Object.entries(answers).map(([questionId, optionId]) => ({
        question_id: Number(questionId),
        option_id: optionId,
      }));
      const data = await submitQuiz(payload);
      setResult(data);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Skeleton active paragraph={{ rows: 8 }} className="glass-card" />;
  }

  return (
    <section>
      <Card className="glass-card" bordered={false}>
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          <Typography.Title level={3} style={{ margin: 0 }}>
            在线财经素养测评
          </Typography.Title>
          <Typography.Text type="secondary">请认真完成全部单选题，系统会自动生成你的等级与学习建议。</Typography.Text>
          {questions.map((question, index) => (
            <Card key={question.id} size="small" title={`第${index + 1}题 · ${question.category}`}>
              <Space direction="vertical" size="small" style={{ width: "100%" }}>
                <Typography.Text>{question.title}</Typography.Text>
                <Radio.Group
                  value={answers[question.id]}
                  onChange={(event) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [question.id]: event.target.value,
                    }))
                  }
                >
                  <Space direction="vertical">
                    {question.options.map((option) => (
                      <Radio key={option.id} value={option.id}>
                        {option.content}
                      </Radio>
                    ))}
                  </Space>
                </Radio.Group>
              </Space>
            </Card>
          ))}

          <Button type="primary" size="large" disabled={!isComplete} loading={submitting} onClick={handleSubmit}>
            提交测评并生成报告
          </Button>

          {result && (
            <>
              <Divider />
              <Space wrap size="large">
                <Card>
                  <Statistic title="得分" value={`${result.score}/${result.total}`} />
                </Card>
                <Card>
                  <Statistic title="等级" value={result.level} />
                </Card>
              </Space>
              <Card type="inner" title="提升建议">
                <Typography.Text>{result.suggestion}</Typography.Text>
              </Card>
            </>
          )}
        </Space>
      </Card>
    </section>
  );
}
