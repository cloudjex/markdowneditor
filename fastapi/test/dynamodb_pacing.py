import threading
import time

WRITE_OPERATIONS = {
    "PutItem",
    "DeleteItem",
    "UpdateItem",
    "BatchWriteItem",
    "TransactWriteItems",
}
WRITE_INTERVAL_SECONDS = 1.0


class DynamoDBWritePacer:
    def __init__(self):
        # Share the interval across clients and threads in this pytest process.
        self._lock = threading.Lock()
        self._last_write = None

    def wait(self):
        # Acquire the lock to ensure only one thread can check and sleep at a time.
        with self._lock:
            if self._last_write is not None:
                # Monotonic time is unaffected by system clock adjustments.
                delay = WRITE_INTERVAL_SECONDS - (time.monotonic() - self._last_write)
                if delay > 0:
                    time.sleep(delay)
            self._last_write = time.monotonic()


def pace_dynamodb_writes(original_call, pacer):
    def call(client, operation_name, api_params):
        # Pace writes only; botocore still handles retries and propagates failures.
        if (
            client.meta.service_model.service_name == "dynamodb"
            and operation_name in WRITE_OPERATIONS
        ):
            pacer.wait()
        return original_call(client, operation_name, api_params)

    return call
