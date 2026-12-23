"""/auth ve /users/me adımları."""
from getgauge.python import Messages, data_store, step

from core import context, test_data
from services.auth_service import AuthService
from services.user_service import UserService

CREATED_USER = "created_user"


def _created_user() -> dict:
    user = data_store.scenario.get(CREATED_USER)
    if not user:
        raise RuntimeError("Önce 'Benzersiz bir test kullanıcısı oluşturulur' adımı çalışmalı")
    return user


@step("Benzersiz bir test kullanıcısı oluşturulur")
def create_unique_user():
    username = test_data.unique_username()
    body = test_data.payload("register_valid", username=username)
    response = AuthService(context.api()).register(body["username"], body["email"], body["password"])
    context.set_last_response(response)
    assert response.status == 200, f"Test kullanıcısı oluşturulamadı: {response.status} {response.text}"
    data_store.scenario[CREATED_USER] = body
    Messages.write_message(f"Oluşturulan kullanıcı: {username}")


@step("Oluşturulan kullanıcı ile tekrar kayıt isteği gönderilir")
def register_same_user_again():
    user = _created_user()
    response = AuthService(context.api()).register(user["username"], user["email"], user["password"])
    context.set_last_response(response)


@step("Kısa şifre ile kayıt isteği gönderilir")
def register_with_short_password():
    username = test_data.unique_username()
    response = AuthService(context.api()).register(
        username, f"{username}@example.com", test_data.users()["short_password"]
    )
    context.set_last_response(response)


@step("Oluşturulan kullanıcı ile giriş isteği gönderilir")
def login_with_created_user():
    user = _created_user()
    response = AuthService(context.api()).login(user["username"], user["password"])
    context.set_last_response(response)
    if response.status == 200:
        context.set_token(response.json["token"])


@step("Oluşturulan kullanıcının e-postası ile giriş isteği gönderilir")
def login_with_created_user_email():
    user = _created_user()
    response = AuthService(context.api()).login(user["email"], user["password"])
    context.set_last_response(response)


@step("Oluşturulan kullanıcı yanlış şifre ile giriş isteği gönderir")
def login_with_wrong_password():
    user = _created_user()
    response = AuthService(context.api()).login(user["username"], test_data.users()["invalid_password"])
    context.set_last_response(response)


@step("Giriş yapan kullanıcının profili istenir")
def get_my_profile():
    context.set_last_response(UserService(context.api()).me(context.token()))


@step("Token olmadan kullanıcı profili istenir")
def get_my_profile_without_token():
    context.set_last_response(UserService(context.api()).me(None))


@step("Yanıttaki kullanıcı adı oluşturulan kullanıcı ile aynı olmalı")
def username_should_match_created():
    expected = _created_user()["username"]
    actual = context.last_response().json.get("username")
    assert actual == expected, f"Beklenen kullanıcı adı {expected}, gelen {actual}"
