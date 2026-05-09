from pydantic import BaseModel, EmailStr, Field, model_validator


class RegisterRequest(BaseModel):
    email: EmailStr | None = None
    phone: str | None = Field(default=None, min_length=11, max_length=11, pattern=r"^1\d{10}$")
    name: str = Field(min_length=2, max_length=30)
    password: str = Field(min_length=6, max_length=32)

    @model_validator(mode="after")
    def validate_contact(self):
        if not self.email and not self.phone:
            raise ValueError("邮箱和手机号至少填写一项")
        return self


class LoginRequest(BaseModel):
    account: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=6, max_length=32)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserProfile(BaseModel):
    id: int
    email: EmailStr | None
    phone: str | None
    name: str
    is_admin: bool

    class Config:
        from_attributes = True
