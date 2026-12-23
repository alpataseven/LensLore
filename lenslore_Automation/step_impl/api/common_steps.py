"""Her API senaryosunda kullanılabilen genel kontrol adımları."""
from getgauge.python import step

from core import context
from core.api import assertions


@step("Yanıt durum kodu <status> olmalı")
def status_should_be(status):
    assertions.assert_status(context.last_response(), int(status))


@step("Yanıtta <field> alanı dolu olmalı")
def field_should_not_be_empty(field):
    assertions.assert_field_not_empty(context.last_response(), field)


@step("Yanıttaki <field> alanı <value> olmalı")
def field_should_equal(field, value):
    assertions.assert_field_equals(context.last_response(), field, value)


@step("Yanıt <schema> şemasına uymalı")
def should_match_schema(schema):
    assertions.assert_matches_schema(context.last_response(), schema)


@step("Yanıt süresi <ms> ms altında olmalı")
def response_time_under(ms):
    assertions.assert_response_time_under(context.last_response(), int(ms))
