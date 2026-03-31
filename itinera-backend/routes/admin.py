from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from utils.jwt_helper import role_required
from db import get_db_connection

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/packages', methods=['GET', 'POST'])
@jwt_required()
@role_required('Admin')
def handle_packages():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    if request.method == 'GET':
        cursor.execute("""
            SELECT p.*, d.destination_name 
            FROM tour_packages p 
            LEFT JOIN destinations d ON p.destination_id = d.destination_id
        """)
        packages = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify({"success": True, "data": packages})
        
    if request.method == 'POST':
        data = request.json
        try:
            cursor.execute("""
                INSERT INTO tour_packages (package_name, destination_id, duration_days, base_price, description, image_url)
                VALUES (%s, %s, %s, %s, %s, %s)
            """, (data['package_name'], data['destination_id'], data['duration_days'], data['base_price'], data.get('description', ''), data.get('image_url', '')))
            conn.commit()
            return jsonify({"success": True, "message": "Package created successfully"})
        except Exception as e:
            conn.rollback()
            return jsonify({"success": False, "message": str(e)}), 400
        finally:
            cursor.close()
            conn.close()

@admin_bp.route('/packages/<int:id>', methods=['PUT', 'DELETE'])
@jwt_required()
@role_required('Admin')
def handle_package(id):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        if request.method == 'DELETE':
            cursor.execute("DELETE FROM tour_packages WHERE package_id = %s", (id,))
            conn.commit()
            return jsonify({"success": True, "message": "Package deleted"})
            
        if request.method == 'PUT':
            data = request.json
            cursor.execute("""
                UPDATE tour_packages 
                SET package_name=%s, destination_id=%s, duration_days=%s, base_price=%s, description=%s, image_url=%s
                WHERE package_id=%s
            """, (data['package_name'], data['destination_id'], data['duration_days'], data['base_price'], data.get('description', ''), data.get('image_url', ''), id))
            conn.commit()
            return jsonify({"success": True, "message": "Package updated"})
    except Exception as e:
        conn.rollback()
        return jsonify({"success": False, "message": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

@admin_bp.route('/destinations', methods=['GET', 'POST'])
@jwt_required()
@role_required('Admin')
def handle_destinations():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    if request.method == 'GET':
        cursor.execute("SELECT * FROM destinations")
        destinations = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify({"success": True, "data": destinations})
    if request.method == 'POST':
        data = request.json
        try:
            cursor.execute("INSERT INTO destinations (destination_name, country, state) VALUES (%s, %s, %s)", 
                           (data['destination_name'], data['country'], data.get('state', '')))
            conn.commit()
            return jsonify({"success": True, "message": "Destination added"})
        except Exception as e:
            conn.rollback()
            return jsonify({"success": False, "message": str(e)}), 400
        finally:
            cursor.close()
            conn.close()
            
@admin_bp.route('/bookings', methods=['GET'])
@jwt_required()
@role_required('Admin')
def get_bookings():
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

@admin_bp.route('/bookings/<int:id>/status', methods=['PUT'])
@jwt_required()
@role_required('Admin')
def update_booking_status(id):
    conn = get_db_connection()
    cursor = conn.cursor()
    status = request.json.get('booking_status')
    try:
        cursor.execute("UPDATE bookings SET booking_status = %s WHERE booking_id = %s", (status, id))
        conn.commit()
        return jsonify({"success": True, "message": "Booking status updated"})
    except Exception as e:
        conn.rollback()
        return jsonify({"success": False, "message": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

@admin_bp.route('/reports', methods=['GET'])
@jwt_required()
@role_required('Admin')
def get_reports():
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.callproc('itinera_GetBookingReport', (start_date, end_date))
        reports = []
        for result in cursor.stored_results():
            reports = result.fetchall()
        return jsonify({"success": True, "data": reports})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

@admin_bp.route('/stats', methods=['GET'])
@jwt_required()
@role_required('Admin')
def get_stats():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT COUNT(*) as total_packages FROM tour_packages")
        total_packages = cursor.fetchone()['total_packages']
        
        cursor.execute("SELECT COUNT(*) as total_bookings FROM bookings")
        total_bookings = cursor.fetchone()['total_bookings']
        
        cursor.execute("SELECT COALESCE(SUM(total_amount), 0) as total_revenue FROM bookings WHERE booking_status = 'Confirmed'")
        total_revenue = cursor.fetchone()['total_revenue']
        
        cursor.execute("SELECT COUNT(*) as total_customers FROM customers")
        total_customers = cursor.fetchone()['total_customers']
        
        return jsonify({"success": True, "data": {
            "total_packages": total_packages,
            "total_bookings": total_bookings,
            "total_revenue": total_revenue,
            "total_customers": total_customers
        }})
    finally:
        cursor.close()
        conn.close()
