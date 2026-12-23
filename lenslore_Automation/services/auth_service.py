"""/auth endpointleri. Backend'de bir yol değişirse sadece burası güncellenir."""
from core.api.api_client import ApiClient, ApiResponse


class AuthService:
    def __init__(self, client: ApiClient):
        self.client = client

    def register(self, username: str, email: str, password: str) -> ApiResponse:
        return self.client.post(
            "auth/register",
            json_body={"username": username, "email": email, "password": password},
        )

    def login(self, username_or_email: str, password: str) -> ApiResponse:
        return self.client.post(
            "auth/login",
            json_body={"usernameOrEmail": username_or_email, "password": password},
        )
