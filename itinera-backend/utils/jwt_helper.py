from flask_jwt_extended import get_jwt

def role_required(required_role):
    def wrapper(fn):
        def decorator(*args, **kwargs):
            claims = get_jwt()
            if claims.get("role") != required_role:
                return {"success": False, "message": "Access denied. Insufficient privileges."}, 403
            return fn(*args, **kwargs)
        decorator.__name__ = fn.__name__
        return decorator
    return wrapper
