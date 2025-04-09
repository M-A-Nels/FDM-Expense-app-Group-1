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
    job_role ENUM('admin', 'finance', 'manager', 'employee') NOT NULL
);

-- Table: account
-- Stores login information of all users
-- Attributes: user_id, email, user_password
CREATE TABLE account (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(255) UNIQUE NOT NULL,
    pass VARCHAR(255) NOT NULL,  
    user_id INT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
);

CREATE TABLE employee_account (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT UNIQUE NOT NULL,
    --manager_id INT,
    FOREIGN KEY (account_id) REFERENCES account(id) ON DELETE CASCADE,
    --FOREIGN KEY (manager_id) REFERENCES manager_account(id) ON DELETE SET NULL,
);

CREATE TABLE manager_account (
    id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id INT UNIQUE NOT NULL,
    FOREIGN KEY (employee_id) REFERENCES employee_account(id) ON DELETE CASCADE
);

CREATE TABLE employees_under_manager (
    manager_id INT NOT NULL,
    employee_id INT NOT NULL,
    PRIMARY KEY (manager_id, employee_id) UNIQUE NOT NULL,
    FOREIGN KEY (manager_id) REFERENCES manager_account(id) ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES employee_account(id) ON DELETE CASCADE
);

CREATE TABLE finance_account (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT UNIQUE NOT NULL,
    FOREIGN KEY (account_id) REFERENCES account(id) ON DELETE CASCADE,
);

CREATE TABLE claims_under_finance (
    finance_id INT NOT NULL,
    claim_id INT NOT NULL,
    PRIMARY KEY (fiannce_id, claim_id),
    FOREIGN KEY (fiannce_id) REFERENCES finance_account(id) ON DELETE CASCADE,
    FOREIGN KEY (claim_id) REFERENCES claim(id) ON DELETE CASCADE
);

-- Table: claim
-- Stores information about claims
-- Attributes: id, user_id, title, claim_type, claim_desc (description), amount, claim_status
CREATE TABLE claim (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    vendor VARCHAR(255) NOT NULL,
    claim_type ENUM('travel', 'accommodation', 'food', 'other') NOT NULL,
    claim_desc TEXT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
    currency VARCHAR(10) DEFAULT 'GBP',
    FOREIGN KEY (user_id) REFERENCES user(id)
);

/*
CREATE TABLE unsubmitted_claim (
    claim_id INT PRIMARY KEY NOT NULL,
    FOREIGN KEY (claim_id) REFERENCES claim(id) ON DELETE CASCADE
);
*/

-- Table: submitted_claim
-- Stores further information about claims which are submitted
-- Attributes: id, claim_id, date_submitted, rejection_reason, reimbursement_amount
CREATE TABLE submitted_claim (
    claim_id INT PRIMARY KEY NOT NULL,
    date_submitted TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    claim_status ENUM('manager_approved','finance_approved','rejected','pending') NOT NULL DEFAULT 'pending',
    rejection_reason TEXT DEFAULT NULL,
    reimbursement_amount DECIMAL(10, 2) DEFAULT NULL,
    FOREIGN KEY (claim_id) REFERENCES claim(id) ON DELETE CASCADE
);

-- Table: proof
-- Stores information about proof provided
-- Attributes: id, claim_id, proof_url (which points to a url in side the backend which holds the e.g. image)
CREATE TABLE proof (
    claim_id INT NOT NULL,
    proof_url VARCHAR(255) NOT NULL,
    PRIMARY KEY (claim_id,proof_url) UNIQUE NOT NULL,
    FOREIGN KEY (claim_id) REFERENCES claim(id) ON DELETE CASCADE
);

INSERT INTO user (f_name, l_name, country, dob, job_role) VALUES ('system','admin','England','2025-03-26','admin');
INSERT INTO account (username, pass, user_id) VALUES ('sysadmin', 'Temppass$2025', (SELECT id FROM user WHERE f_name = 'system'));


--Script for testing :
/*

CREATE DATABASE IF NOT EXISTS `FDMDB`;
USE `FDMDB`;

CREATE TABLE user (
    id INT PRIMARY KEY AUTO_INCREMENT,
    f_name VARCHAR(50) NOT NULL,
    l_name VARCHAR(50) NOT NULL,
    country VARCHAR(100),
    dob DATE,
    job_role ENUM('admin', 'finance', 'manager', 'employee') NOT NULL
    key VARCHAR(100) DEFAULT NULL,
);

CREATE TABLE account (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(255) UNIQUE NOT NULL,
    pass VARCHAR(255) NOT NULL,  
    user_id INT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
);

CREATE TABLE employee_account (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT UNIQUE NOT NULL,
    FOREIGN KEY (account_id) REFERENCES account(id) ON DELETE CASCADE
);

CREATE TABLE manager_account (
    id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id INT UNIQUE NOT NULL,
    FOREIGN KEY (employee_id) REFERENCES employee_account(id) ON DELETE CASCADE
);

CREATE TABLE employees_under_manager (
    manager_id INT NOT NULL,
    employee_id INT NOT NULL,
    PRIMARY KEY (manager_id, employee_id),
    FOREIGN KEY (manager_id) REFERENCES manager_account(id) ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES employee_account(id) ON DELETE CASCADE
);

CREATE TABLE finance_account (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT UNIQUE NOT NULL,
    FOREIGN KEY (account_id) REFERENCES account(id) ON DELETE CASCADE
);

CREATE TABLE claim (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    vendor VARCHAR(255) NOT NULL,
    claim_type ENUM('travel', 'accommodation', 'food', 'other') NOT NULL,
    claim_desc TEXT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
    currency VARCHAR(10) DEFAULT 'GBP',
    FOREIGN KEY (user_id) REFERENCES user(id)
);

CREATE TABLE claims_under_finance (
    finance_id INT NOT NULL,
    claim_id INT NOT NULL,
    PRIMARY KEY (finance_id, claim_id),
    FOREIGN KEY (finance_id) REFERENCES finance_account(id) ON DELETE CASCADE,
    FOREIGN KEY (claim_id) REFERENCES claim(id) ON DELETE CASCADE
);

CREATE TABLE submitted_claim (
    claim_id INT PRIMARY KEY NOT NULL,
    date_submitted TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    claim_status ENUM('manager_approved','finance_approved','rejected','pending') NOT NULL DEFAULT 'pending',
    rejection_reason TEXT DEFAULT NULL,
    reimbursement_amount DECIMAL(10, 2) DEFAULT NULL,
    FOREIGN KEY (claim_id) REFERENCES claim(id) ON DELETE CASCADE
);

CREATE TABLE proof (
    claim_id INT NOT NULL,
    proof_url VARCHAR(255) NOT NULL,
    PRIMARY KEY (claim_id, proof_url),
    FOREIGN KEY (claim_id) REFERENCES claim(id) ON DELETE CASCADE
);

INSERT INTO user (f_name, l_name, country, dob, job_role) VALUES ('system','admin','England','2025-03-26','admin');
INSERT INTO account (username, pass, user_id) VALUES ('sys', 'a', (SELECT id FROM user WHERE f_name = 'system'));

*/