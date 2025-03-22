-- written using mysql

-- Creates the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS `FDMDB`;
USE `FDMDB`;

-- Table: user
-- Used to stored user information
-- Attributes: id, f_name (first name), l_name (last name), country, dob, manager id
CREATE TABLE user (
    id INT PRIMARY KEY AUTO_INCREMENT,
    f_name VARCHAR(50) NOT NULL,
    l_name VARCHAR(50) NOT NULL,
    country VARCHAR(100),
    dob DATE,
    manager_id INT DEFAULT NULL,
    -- manager id references id of another user on the database 
    FOREIGN KEY (manager_id) REFERENCES user(id) ON DELETE CASCADE
);

-- Table: role
-- Stores all roles (allows for easy addition of new roles), each role being assigned to a unique id
-- Attributes: id (for each role), role_name
CREATE TABLE role (
    id INT PRIMARY KEY AUTO_INCREMENT,
    role_name ENUM('employee', 'manager', 'finance') UNIQUE NOT NULL
);

-- Table: user_role
-- Maps roles to users (allows users to have multiple roles e.g. be in finance and be a manager)
-- Attributes: user_id, role_id
CREATE TABLE user_role (
    user_id INT,
    role_id INT,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES role(id) ON DELETE CASCADE
);

-- Table: account
-- Stores login information of all users
-- Attributes: user_id, email, user_password
CREATE TABLE account (
    user_id INT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    user_password VARCHAR(255) NOT NULL,  
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
);

-- Table: claim
-- Stores information about claims
-- Attributes: id, user_id, title, claim_type, claim_desc (description), amount, claim_status
CREATE TABLE claim (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    claim_type ENUM('travel', 'accommodation', 'food', 'other') NOT NULL,
    claim_desc TEXT NOT NULL,
    amount INT NOT NULL CHECK (amount > 0),
    claim_status ENUM('unsubmitted', 'submitted', 'approved', 'reimbursed', 'rejected') DEFAULT 'unsubmitted',
    currency VARCHAR(10) DEFAULT 'GBP',
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
);

-- Table: submitted_claim
-- Stores further information about claims which are submitted
-- Attributes: id, claim_id, date_submitted, rejection_reason, reimbursement_amount
CREATE TABLE submitted_claim (
    id INT PRIMARY KEY AUTO_INCREMENT,
    claim_id INT NOT NULL,
    date_submitted TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    rejection_reason TEXT DEFAULT NULL,
    reimbursement_amount INT DEFAULT NULL,
    FOREIGN KEY (claim_id) REFERENCES claim(id) ON DELETE CASCADE
);

-- Table: proof
-- Stores information about proof provided
-- Attributes: id, claim_id, proof_url (which points to a url which holds the e.g. image)
CREATE TABLE proof (
    id INT PRIMARY KEY AUTO_INCREMENT,
    claim_id INT NOT NULL,
    proof_url VARCHAR(255) NOT NULL,
    FOREIGN KEY (claim_id) REFERENCES claim(id) ON DELETE CASCADE
);