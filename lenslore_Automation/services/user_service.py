"""/users endpointleri."""
from core.api.api_client import ApiClient, ApiResponse


class UserService:
    def __init__(self, client: ApiClient):
        self.client = client

    def me(self, token: str | None) -> ApiResponse:
        return self.client.get("users/me", token=token)

    def get_by_id(self, user_id: int) -> ApiResponse:
        return self.client.get(f"users/{user_id}")

    def search(self, query: str) -> ApiResponse:
        return self.client.get("users/search", params={"q": query})
