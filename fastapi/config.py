import os

# application settings
WEB_APP_URL = "https://md-ui.cloudjex.com"

# jwt settings
JWT_KEY = os.environ.get("JWT_KEY", "local.test")
API_URL = "md-api.cloudjex.com"

# dynamodb settings
TABLE_NAME = "cloudjex-table"

# smtp settings
SMTP_FROM = "cloudjex.com<auto@cloudjex.com>"
SMTP_HOST = "smtp.resend.com"
SMTP_PORT = 587
SMTP_USER = "resend"
SMTP_PASSWORD = os.environ.get("SMTP_PASSWORD")

# for API documentation
RES_400 = {"description": "BadRequest Error"}
RES_401 = {"description": "Unauthorized Error"}
RES_403 = {"description": "Forbidden Error"}
RES_404 = {"description": "NotFound Error"}
RES_409 = {"description": "Conflict Error"}
RES_422 = {"description": "Validation Error"}
