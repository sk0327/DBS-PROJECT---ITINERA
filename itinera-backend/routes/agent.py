from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from utils.jwt_helper import role_required
from db import get_db_connection

agent_bp = Blueprint('agent', __name__)

@agent_bp.route('/bookings', methods=['GET'])
@jwt_required()
@role_required('Agent')
def get_all_bookings():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT b.*, c.name as customer_name, p.package_name 
        FROM bookings b
        JOIN customers c ON b.customer_id = c.customer_id
        JOIN tour_packages p ON b.package_id = p.package_id
    """)
    bookings = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify({"success": True, "data": bookings})

@agent_bp.route('/itinerary/<int:id>', methods=['PUT'])
@jwt_required()
@role_required('Agent')
def update_itinerary(id):
    data = request.json
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        activity = data.get('activity_description')
        accomodation = data.get('accommodation_details')
        transport = data.get('transport_details')
        
        cursor.execute("""
            UPDATE itineraries 
            SET activity_description=%s, accommodation_details=%s, transport_details=%s
            WHERE itinerary_id=%s
        """, (activity, accomodation, transport, id))
        conn.commit()
        return jsonify({"success": True, "message": "Itinerary day updated"})
    except Exception as e:
        conn.rollback()
        return jsonify({"success": False, "message": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
