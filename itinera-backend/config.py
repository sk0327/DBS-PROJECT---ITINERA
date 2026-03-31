import os

APP_NAME = "ITINERA"
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': 'yourpassword',
    'database': 'itinera_db'
}
JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'itinera-secret-key-2025')
