from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token
from db import get_db_connection

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    contact = data.get('contact', '')
    role = data.get('role', 'Customer') # Admin, Customer, Agent
    address = data.get('address', '')

    if not all([name, email, password, role]):
        return jsonify({"success": False, "message": "Missing required fields"}), 400

    hashed_pw = generate_password_hash(password)
    conn = get_db_connection()
    if not conn:
        return jsonify({"success": False, "message": "Database error"}), 500

    cursor = conn.cursor()
    try:
        if role in ['Admin', 'Customer']:
            cursor.execute(
                "INSERT INTO customers (name, email, contact_number, address, password_hash) VALUES (%s, %s, %s, %s, %s)",
                (name, email, contact, address, hashed_pw)
            )
            inserted_id = cursor.lastrowid
        elif role == 'Agent':
            cursor.execute(
                "INSERT INTO travel_agents (name, email, contact_number, password_hash) VALUES (%s, %s, %s, %s)",
                (name, email, contact, hashed_pw)
            )
            inserted_id = cursor.lastrowid
        else:
            return jsonify({"success": False, "message": "Invalid role"}), 400

        cursor.execute(
            "INSERT INTO user_roles (reference_id, role, access_level) VALUES (%s, %s, %s)",
            (inserted_id, role, 1 if role == 'Customer' else 2)
        )
        conn.commit()
        
        # Determine token details
        access_token = create_access_token(identity=str(inserted_id), additional_claims={"role": role, "name": name})
        return jsonify({"success": True, "data": {"token": access_token, "role": role, "name": name, "id": inserted_id}, "message": "Registered successfully"})
    except Exception as e:
        conn.rollback()
        return jsonify({"success": False, "message": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')
    role = data.get('role')

    if not all([email, password, role]):
        return jsonify({"success": False, "message": "Missing required fields"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"success": False, "message": "Database error"}), 500

    cursor = conn.cursor(dictionary=True)
    try:
        user_record = None
        user_id = None
        if role in ['Admin', 'Customer']:
            cursor.execute("SELECT customer_id, name, password_hash FROM customers WHERE email = %s", (email,))
            row = cursor.fetchone()
            if row:
                user_record = row
                user_id = row['customer_id']
        elif role == 'Agent':
            cursor.execute("SELECT agent_id, name, password_hash FROM travel_agents WHERE email = %s", (email,))
            row = cursor.fetchone()
            if row:
                user_record = row
                user_id = row['agent_id']
        
        if not user_record or not check_password_hash(user_record['password_hash'], password):
            return jsonify({"success": False, "message": "Invalid credentials"}), 401
            
        access_token = create_access_token(identity=str(user_id), additional_claims={"role": role, "name": user_record['name']})
        return jsonify({
            "success": True, 
            "data": {"token": access_token, "role": role, "name": user_record['name'], "id": user_id},
            "message": "Login successful"
        })
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        cursor.close()
        conn.close()
