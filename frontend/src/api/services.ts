import api from "./client";

export interface Profile {
  id: number;
  email: string | null;
  phone: string | null;
  name: string;
  is_admin: boolean;
}

export interface QuestionOption {
  id: number;
  content: string;
  sort_order: number;
  is_correct?: boolean;
}

export interface Question {
  id: number;
  title: string;
  category: string;
  options: QuestionOption[];
}

export interface Attempt {
  id: number;
  score: number;
  total: number;
  level: string;
  suggestion: string;
  created_at: string;
}

export interface LearningResource {
  id: number;
  title: string;
  resource_type: string;
  level: string;
  description: string;
  url: string;
}

export interface FraudCase {
  id: number;
  title: string;
  scam_type: string;
  loss_amount: number;
  warning: string;
}

export interface BudgetPlan {
  id: number;
  name: string;
  income_range: string;
  saving_ratio: number;
  invest_ratio: number;
  consume_ratio: number;
  note: string;
}

export async function login(account: string, password: string) {
  const { data } = await api.post<{ access_token: string }>("/auth/login", { account, password });
  return data;
}

export async function register(name: string, email: string | undefined, phone: string | undefined, password: string) {
  const { data } = await api.post<Profile>("/auth/register", { name, email, phone, password });
  return data;
}

export async function me() {
  const { data } = await api.get<Profile>("/auth/me");
  return data;
}

export async function fetchQuestions() {
  const { data } = await api.get<Question[]>("/quiz/questions");
  return data;
}

export async function submitQuiz(answers: { question_id: number; option_id: number }[]) {
  const { data } = await api.post<{ score: number; total: number; level: string; suggestion: string }>("/quiz/submit", {
    answers,
  });
  return data;
}

export async function fetchHistory() {
  const { data } = await api.get<Attempt[]>("/quiz/history");
  return data;
}

export async function fetchLearningResources() {
  const { data } = await api.get<LearningResource[]>("/content/resources");
  return data;
}

export async function fetchFraudCases() {
  const { data } = await api.get<FraudCase[]>("/content/fraud-cases");
  return data;
}

export async function fetchBudgetPlans() {
  const { data } = await api.get<BudgetPlan[]>("/content/budget-plans");
  return data;
}

export async function adminListQuestions() {
  const { data } = await api.get<Question[]>("/admin/questions");
  return data;
}

export interface AdminQuestionForm {
  title: string;
  category: string;
  options: Array<{ content: string; sort_order: number; is_correct: boolean }>;
}

export async function adminCreateQuestion(payload: AdminQuestionForm) {
  const { data } = await api.post<Question>("/admin/questions", payload);
  return data;
}

export async function adminUpdateQuestion(id: number, payload: AdminQuestionForm) {
  const { data } = await api.put<Question>(`/admin/questions/${id}`, payload);
  return data;
}

export async function adminDeleteQuestion(id: number) {
  const { data } = await api.delete<{ message: string }>(`/admin/questions/${id}`);
  return data;
}

export interface AdminStats {
  user_count: number;
  attempt_count: number;
  question_count: number;
  avg_accuracy_rate: number;
}

export async function adminGetStats() {
  const { data } = await api.get<AdminStats>("/admin/stats");
  return data;
}

export async function adminListResources() {
  const { data } = await api.get<LearningResource[]>("/admin/resources");
  return data;
}

export async function adminCreateResource(payload: Omit<LearningResource, "id">) {
  const { data } = await api.post<LearningResource>("/admin/resources", payload);
  return data;
}

export async function adminUpdateResource(id: number, payload: Omit<LearningResource, "id">) {
  const { data } = await api.put<LearningResource>(`/admin/resources/${id}`, payload);
  return data;
}

export async function adminDeleteResource(id: number) {
  const { data } = await api.delete<{ message: string }>(`/admin/resources/${id}`);
  return data;
}

export async function adminListFraudCases() {
  const { data } = await api.get<FraudCase[]>("/admin/fraud-cases");
  return data;
}

export async function adminCreateFraudCase(payload: Omit<FraudCase, "id">) {
  const { data } = await api.post<FraudCase>("/admin/fraud-cases", payload);
  return data;
}

export async function adminUpdateFraudCase(id: number, payload: Omit<FraudCase, "id">) {
  const { data } = await api.put<FraudCase>(`/admin/fraud-cases/${id}`, payload);
  return data;
}

export async function adminDeleteFraudCase(id: number) {
  const { data } = await api.delete<{ message: string }>(`/admin/fraud-cases/${id}`);
  return data;
}

export async function adminListBudgetPlans() {
  const { data } = await api.get<BudgetPlan[]>("/admin/budget-plans");
  return data;
}

export async function adminCreateBudgetPlan(payload: Omit<BudgetPlan, "id">) {
  const { data } = await api.post<BudgetPlan>("/admin/budget-plans", payload);
  return data;
}

export async function adminUpdateBudgetPlan(id: number, payload: Omit<BudgetPlan, "id">) {
  const { data } = await api.put<BudgetPlan>(`/admin/budget-plans/${id}`, payload);
  return data;
}

export async function adminDeleteBudgetPlan(id: number) {
  const { data } = await api.delete<{ message: string }>(`/admin/budget-plans/${id}`);
  return data;
}
