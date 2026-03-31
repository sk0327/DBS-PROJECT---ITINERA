from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from utils.jwt_helper import role_required
from db import get_db_connection
from datetime import date

customer_bp = Blueprint('customer', __name__)

@customer_bp.route('/packages', methods=['GET'])
def get_all_packages():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT p.*, d.destination_name, d.country 
        FROM tour_packages p 
        LEFT JOIN destinations d ON p.destination_id = d.destination_id
    """)
    packages = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify({"success": True, "data": packages})

@customer_bp.route('/packages/<int:id>', methods=['GET'])
def get_package_detail(id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT p.*, d.destination_name, d.country 
        FROM tour_packages p 
        LEFT JOIN destinations d ON p.destination_id = d.destination_id
        WHERE p.package_id = %s
    """, (id,))
    package = cursor.fetchone()
    
    if package:
        cursor.execute("SELECT * FROM itineraries WHERE package_id = %s ORDER BY day_number ASC", (id,))
        package['itinerary'] = cursor.fetchall()
        
    cursor.close()
    conn.close()
    return jsonify({"success": True, "data": package})

@customer_bp.route('/bookings', methods=['POST'])
@jwt_required()
@role_required('Customer')
def create_booking():
    customer_id = get_jwt_identity()
    data = request.json
    
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        today = date.today().strftime('%Y-%m-%d')
        cursor.execute("""
            INSERT INTO bookings (customer_id, package_id, booking_date, travel_date, number_of_people)
            VALUES (%s, %s, %s, %s, %s)
        """, (customer_id, data['package_id'], today, data['travel_date'], data['number_of_people']))
        conn.commit()
        return jsonify({"success": True, "message": "Booking created, pending payment"})
    except Exception as e:
        conn.rollback()
        return jsonify({"success": False, "message": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

@customer_bp.route('/bookings', methods=['GET'])
@jwt_required()
@role_required('Customer')
def my_bookings():
    customer_id = get_jwt_identity()
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT b.*, p.package_name 
        FROM bookings b
        JOIN tour_packages p ON b.package_id = p.package_id
        WHERE b.customer_id = %s
        ORDER BY b.booking_date DESC
    """, (customer_id,))
    bookings = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify({"success": True, "data": bookings})

@customer_bp.route('/bookings/<int:id>/cancel', methods=['PUT'])
@jwt_required()
@role_required('Customer')
def cancel_booking(id):
    customer_id = get_jwt_identity() # Add additional check to ensure booking belongs to user
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.callproc('itinera_CancelBooking', (id,))
        conn.commit()
        return jsonify({"success": True, "message": "Booking cancelled"})
    except Exception as e:
        conn.rollback()
        return jsonify({"success": False, "message": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

@customer_bp.route('/payments', methods=['POST'])
@jwt_required()
@role_required('Customer')
def create_payment():
    data = request.json
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        today = date.today().strftime('%Y-%m-%d')
        cursor.execute("""
            INSERT INTO payments (booking_id, payment_date, payment_mode, payment_status, transaction_id)
            VALUES (%s, %s, %s, %s, %s)
        """, (data['booking_id'], today, data.get('payment_mode', 'Card'), data.get('payment_status', 'Success'), data.get('transaction_id', 'TXN_DUMMY')))
        conn.commit()
        return jsonify({"success": True, "message": "Payment recorded successfully"})
    except Exception as e:
        conn.rollback()
        return jsonify({"success": False, "message": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
