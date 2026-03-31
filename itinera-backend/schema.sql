CREATE DATABASE IF NOT EXISTS itinera_db;
USE itinera_db;

-- 1. DROP TABLES IN REVERSE DEPENDENCY ORDER
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS itineraries;
DROP TABLE IF EXISTS tour_packages;
DROP TABLE IF EXISTS destinations;
DROP TABLE IF EXISTS user_roles;
DROP TABLE IF EXISTS travel_agents;
DROP TABLE IF EXISTS customers;
SET FOREIGN_KEY_CHECKS = 1;

-- 2. CREATE TABLES IN FORWARD DEPENDENCY ORDER

CREATE TABLE destinations (
  destination_id INT AUTO_INCREMENT PRIMARY KEY,
  destination_name VARCHAR(100),
  country VARCHAR(100),
  state VARCHAR(100)
);

CREATE TABLE tour_packages (
  package_id INT AUTO_INCREMENT PRIMARY KEY,
  package_name VARCHAR(150),
  destination_id INT,
  duration_days INT,
  base_price DECIMAL(10,2),
  description TEXT,
  image_url VARCHAR(255),
  FOREIGN KEY (destination_id) REFERENCES destinations(destination_id)
);

CREATE TABLE itineraries (
  itinerary_id INT AUTO_INCREMENT PRIMARY KEY,
  package_id INT,
  day_number INT,
  activity_description TEXT,
  accommodation_details VARCHAR(255),
  transport_details VARCHAR(255),
  FOREIGN KEY (package_id) REFERENCES tour_packages(package_id)
);

CREATE TABLE customers (
  customer_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  contact_number VARCHAR(15),
  address TEXT,
  password_hash VARCHAR(255)
);

CREATE TABLE travel_agents (
  agent_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  contact_number VARCHAR(15),
  password_hash VARCHAR(255)
);

CREATE TABLE user_roles (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  reference_id INT,
  role ENUM('Admin', 'Customer', 'Agent'),
  access_level INT
);

CREATE TABLE bookings (
  booking_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT,
  package_id INT,
  booking_date DATE,
  travel_date DATE,
  number_of_people INT,
  total_amount DECIMAL(10,2),
  booking_status ENUM('Pending','Confirmed','Cancelled','Completed') DEFAULT 'Pending',
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (package_id) REFERENCES tour_packages(package_id)
);

CREATE TABLE payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT,
  payment_date DATE,
  payment_mode VARCHAR(50),
  payment_status VARCHAR(50),
  transaction_id VARCHAR(100),
  FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
);

-- 3. DROP EXISTING TRIGGERS & PROCEDURES (to avoid 'already exists' error)
DROP TRIGGER IF EXISTS itinera_calculate_total;
DROP TRIGGER IF EXISTS itinera_confirm_on_payment;
DROP PROCEDURE IF EXISTS itinera_GetPackagesByDestination;
DROP PROCEDURE IF EXISTS itinera_GetBookingReport;
DROP PROCEDURE IF EXISTS itinera_CancelBooking;

-- 4. ADD TRIGGERS
DELIMITER //

CREATE TRIGGER itinera_calculate_total
BEFORE INSERT ON bookings
FOR EACH ROW
BEGIN
  DECLARE price DECIMAL(10,2);
  SELECT base_price INTO price FROM tour_packages
  WHERE package_id = NEW.package_id;
  SET NEW.total_amount = price * NEW.number_of_people;
END //

CREATE TRIGGER itinera_confirm_on_payment
AFTER UPDATE ON payments
FOR EACH ROW
BEGIN
  IF NEW.payment_status = 'Success' THEN
    UPDATE bookings SET booking_status = 'Confirmed'
    WHERE booking_id = NEW.booking_id;
  END IF;
END //

DELIMITER ;

-- 5. ADD PROCEDURES
DELIMITER //

CREATE PROCEDURE itinera_GetPackagesByDestination(IN dest_id INT)
BEGIN
  SELECT p.*, d.destination_name, d.country FROM tour_packages p
  JOIN destinations d ON p.destination_id = d.destination_id
  WHERE p.destination_id = dest_id;
END //

CREATE PROCEDURE itinera_GetBookingReport(IN start_date DATE, IN end_date DATE)
BEGIN
  SELECT b.booking_id, c.name AS customer_name, p.package_name,
         b.travel_date, b.total_amount, b.booking_status
  FROM bookings b
  JOIN customers c ON b.customer_id = c.customer_id
  JOIN tour_packages p ON b.package_id = p.package_id
  WHERE b.booking_date BETWEEN start_date AND end_date;
END //

CREATE PROCEDURE itinera_CancelBooking(IN bid INT)
BEGIN
  UPDATE bookings SET booking_status = 'Cancelled'
  WHERE booking_id = bid;
END //

DELIMITER ;
