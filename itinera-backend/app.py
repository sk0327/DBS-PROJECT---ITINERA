from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import APP_NAME, JWT_SECRET_KEY

# Blueprints
from routes.auth import auth_bp
from routes.admin import admin_bp
from routes.customer import customer_bp
from routes.agent import agent_bp

app = Flask(APP_NAME)
app.config['JWT_SECRET_KEY'] = JWT_SECRET_KEY

CORS(app, resources={r"/api/*": {"origins": "http://localhost:5173"}})
jwt = JWTManager(app)

# Register Blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(admin_bp, url_prefix='/api/admin')
app.register_blueprint(customer_bp, url_prefix='/api/customer')
app.register_blueprint(agent_bp, url_prefix='/api/agent')

@app.route('/')
def health():
    return jsonify({"success": True, "message": f"{APP_NAME} Backend is running!"})

# Error handler
@app.errorhandler(404)
def not_found(error):
    return jsonify({"success": False, "message": "Resource not found"}), 404

if __name__ == '__main__':
    app.run(debug=True, port=5000)
