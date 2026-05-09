from pydantic import BaseModel


class LearningResourceResponse(BaseModel):
    id: int
    title: str
    resource_type: str
    level: str
    description: str
    url: str

    class Config:
        from_attributes = True


class FraudCaseResponse(BaseModel):
    id: int
    title: str
    scam_type: str
    loss_amount: int
    warning: str

    class Config:
        from_attributes = True


class BudgetPlanResponse(BaseModel):
    id: int
    name: str
    income_range: str
    saving_ratio: int
    invest_ratio: int
    consume_ratio: int
    note: str

    class Config:
        from_attributes = True


class LearningResourceUpsertRequest(BaseModel):
    title: str
    resource_type: str
    level: str
    description: str
    url: str


class FraudCaseUpsertRequest(BaseModel):
    title: str
    scam_type: str
    loss_amount: int
    warning: str


class BudgetPlanUpsertRequest(BaseModel):
    name: str
    income_range: str
    saving_ratio: int
    invest_ratio: int
    consume_ratio: int
    note: str
