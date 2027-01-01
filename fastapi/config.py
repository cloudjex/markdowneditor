import os

# jwt settings
JWT_KEY = os.environ.get(
    # get from environment variable if set, otherwise use default key for testing
    "JWT_KEY",
    "KeyForTest:0417d0b100d991e854b7ba33f126e2e2d232502f4fb8851c0264b1ac",
)
APP_URL = "www.cloudjex.com"

# account lock settings
AUTH_MAX_FAILURES = 5
SIGNIN_LOCK_SECONDS = 15 * 60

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
RES_423 = {"description": "Locked Error"}
