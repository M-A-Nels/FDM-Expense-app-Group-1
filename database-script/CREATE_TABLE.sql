-- written using mysql

CREATE DATABASE IF NOT EXISTS `FDMDB`;
USE `FDMDB`;

CREATE TABLE user (
    id INT PRIMARY KEY AUTO_INCREMENT,
    f_name VARCHAR(50) NOT NULL,
    l_name VARCHAR(50) NOT NULL,
    country VARCHAR(100),
    dob DATE,
    job_role ENUM('admin', 'finance', 'manager', 'employee') NOT NULL,
    qr_key VARCHAR(100) DEFAULT NULL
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

