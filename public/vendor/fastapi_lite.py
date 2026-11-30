
import inspect

class HTTPException(Exception):
    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail
        super().__init__(str(detail))

class BaseModel:
    def __init__(self, **data):
        fields = getattr(type(self), "__annotations__", {})
        missing = [k for k in fields if k not in data]
        if missing:
            raise HTTPException(422, "missing field: " + ", ".join(missing))
        for key, value in data.items():
            if key not in fields:
                continue
            expected = fields[key]
            if expected is str and not isinstance(value, str):
                raise HTTPException(422, key + " must be a string")
            if expected is int and not isinstance(value, int):
                raise HTTPException(422, key + " must be an integer")
            setattr(self, key, value)

class Response:
    def __init__(self, status_code: int, payload):
        self.status_code = status_code
        self._payload = payload
        self.text = str(payload)
    def json(self):
        return self._payload

class FastAPI:
    def __init__(self):
        self.routes = {}
    def post(self, path):
        def decorator(fn):
            self.routes[("POST", path)] = fn
            return fn
        return decorator
    def get(self, path):
        def decorator(fn):
            self.routes[("GET", path)] = fn
            return fn
        return decorator

class TestClient:
    def __init__(self, app):
        self.app = app
    def request(self, method, path, payload=None):
        fn = self.app.routes.get((method, path))
        if fn is None:
            return Response(404, {"detail": "not found"})
        try:
            if payload is None:
                result = fn()
            else:
                params = list(inspect.signature(fn).parameters.values())
                model = params[0].annotation if params else None
                if isinstance(model, type) and issubclass(model, BaseModel):
                    result = fn(model(**payload))
                else:
                    result = fn(**payload)
            return Response(200, result)
        except HTTPException as exc:
            return Response(exc.status_code, {"detail": exc.detail})
        except Exception as exc:
            return Response(500, {"detail": str(exc)})
    def post(self, path, json=None):
        return self.request("POST", path, json)
    def get(self, path):
        return self.request("GET", path)
