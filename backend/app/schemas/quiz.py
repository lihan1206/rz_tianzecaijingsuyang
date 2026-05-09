from pydantic import BaseModel, Field, model_validator


class QuestionOptionBase(BaseModel):
    content: str = Field(min_length=1, max_length=200)
    sort_order: int = Field(default=0, ge=0)


class QuestionOptionCreate(QuestionOptionBase):
    is_correct: bool = False


class QuestionOptionResponse(QuestionOptionBase):
    id: int

    class Config:
        from_attributes = True


class AdminQuestionOptionResponse(QuestionOptionResponse):
    is_correct: bool


class QuestionResponse(BaseModel):
    id: int
    title: str
    category: str
    options: list[QuestionOptionResponse]

    class Config:
        from_attributes = True


class AdminQuestionResponse(BaseModel):
    id: int
    title: str
    category: str
    options: list[AdminQuestionOptionResponse]

    class Config:
        from_attributes = True


class QuestionCreateRequest(BaseModel):
    title: str = Field(min_length=2, max_length=300)
    category: str = Field(min_length=2, max_length=64)
    options: list[QuestionOptionCreate] = Field(min_length=2, max_length=6)

    @model_validator(mode="after")
    def check_exact_one_correct(self):
        correct_count = sum(1 for option in self.options if option.is_correct)
        if correct_count != 1:
            raise ValueError("每道题必须且只能有一个正确答案")
        return self


class AnswerItem(BaseModel):
    question_id: int = Field(gt=0)
    option_id: int = Field(gt=0)


class SubmitQuizRequest(BaseModel):
    answers: list[AnswerItem] = Field(min_length=1)


class SubmitQuizResponse(BaseModel):
    score: int
    total: int
    level: str
    suggestion: str


class AttemptResponse(BaseModel):
    id: int
    score: int
    total: int
    level: str
    suggestion: str
    created_at: str

    class Config:
        from_attributes = True
