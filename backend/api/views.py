import os
import time

from django.shortcuts import render
from django.http import JsonResponse, HttpResponse, FileResponse
import MySQLdb   # Pycharm shows that this is an error but it works fine.
import json
import datetime
import csv
import pyotp
import qrcode

from django.views.decorators.csrf import csrf_exempt

from backend import settings



@csrf_exempt
def addclaimData(request):
    if request.method == 'POST':
        # Connecting to MySQL
        body_unicode = request.body.decode('utf-8')
        body_data = json.loads(body_unicode)
        claims = body_data.get('claims')
        user_id = body_data.get('user_id')

        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="fdmdb")
        cursor = db.cursor()

        claim_ids = []

        for claim in claims:
            print("claim:",claim)
            title = claim.get('title', '')
            vendor = claim.get('vendor', '')
            claim_type = claim.get('type', '').lower()
            description = claim.get('description', '')
            amount = float(claim.get('amount', ''))
            currency = claim.get('currency','')

            # Claim'id, claim_status, currency are auto-generated/default in database sql so we don't need to add them here
            cursor.execute("INSERT INTO claim (user_id, title, vendor, claim_type, claim_desc, amount, currency) VALUES (%s, %s, %s, %s, %s, %s, %s)", (user_id, title, vendor, claim_type, description, amount, currency))
            claim_ids.append(cursor.lastrowid)

        db.commit()
        db.close()

        return JsonResponse(claim_ids, safe=False)
    else:  
        return JsonResponse({'error': 'Invalid request method'}, status=400)

@csrf_exempt
def getUnsubmittedClaims(request):
    if request.method == 'POST':
        try:
            # Step 1: Parse user ID from request
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            user_id = body_data.get('id')

            # Step 2: Connect to DB and fetch unsubmitted claims
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="fdmdb")
            cursor = db.cursor()

            # Fetch all unsubmitted claims for this user that are not already submitted (i.e. not in SubmittedClaim table)
            cursor.execute(
                """
                SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount, c.vendor, c.currency
                FROM claim c
                WHERE c.user_id = %s
                AND NOT EXISTS (
                    SELECT 1 FROM submitted_claim s WHERE s.claim_id = c.id
                );
                """,
                (user_id,)
            )
            claims = cursor.fetchall()

            # Step 3: Format data as JSON
            claims_list = []
            for row in claims:
                claim_data = {
                    'id': row[0],
                    'title': row[1],
                    'type': row[2],
                    'description': row[3],
                    'amount': row[4],
                    'vendor': row[5],
                    'currency' : row[6],
                }
                claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)

        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)

@csrf_exempt
def getSingularUnsubmittedClaim(request):
    if request.method == 'POST':
        try:
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            claim_id = body_data.get('claim_id')
            if not claim_id:
                return JsonResponse({'error': 'claim_id parameter is required'}, status=400)

            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="fdmdb")
            cursor = db.cursor()

            cursor.execute("""
                SELECT c.vendor, c.title, c.claim_type, c.claim_desc, c.amount, c.currency, p.proof_url, c.id
                FROM claim c
                JOIN proof p ON c.id = p.claim_id
                WHERE c.id = %s 
                AND NOT EXISTS (
                    SELECT 1 FROM submitted_claim s WHERE s.claim_id = c.id);
            """, (claim_id,))

            claim_data = cursor.fetchone()
            db.close()

            if not claim_data:
                return JsonResponse({'error': 'Claim not found or already submitted'}, status=404)

            # Format the response to match your frontend structure
            claim = {
                "vendor": claim_data[0] or "",
                "title": claim_data[1] or "",
                "type": claim_data[2] or "",
                "description": claim_data[3] or "",
                "amount": str(claim_data[4]) if claim_data[4] is not None else "",
                "currency": claim_data[5] or "",
                "image": "/"+claim_data[6],
                'id': claim_data[7]
            }

            # Return as a list with one claim to match your frontend pattern
            return JsonResponse([claim], safe=False)

        except Exception as e:
            print(e)
            return JsonResponse({'error': str(e)}, status=500)

    return JsonResponse({'message': 'Only GET allowed'}, status=405)


@csrf_exempt
def getManageSubmittedClaims(request):
    if request.method == 'POST':
        try:
            # Step 1: Parse user IDs from request
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            user_ids = body_data.get('id')  # expecting string or list

            # Ensure user_ids is always a list
            if isinstance(user_ids, str):
                user_ids = [user_ids]

            # Step 2: Connect to DB
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            claims_list = []

            for user_id in user_ids:
                cursor.execute(
                    """
                    SELECT c.id, c.title, c.vendor, c.claim_type, c.claim_desc, c.amount, 
                        s.reimbursement_amount, s.claim_status, s.rejection_reason, c.currency
                    FROM claim c
                    JOIN submitted_claim s ON s.claim_id = c.id
                    WHERE c.user_id = %s 
                    AND s.claim_status = 'pending';
                    """,
                    (user_id,)
                )
                claims = cursor.fetchall()

                # Step 3: Add all claims for this user
                for row in claims:
                    claim_data = {
                        'id': row[0],
                        'title': row[1],
                        'vendor': row[2],
                        'claim_type': row[3],
                        'claim_desc': row[4],
                        'amount': row[5],
                        'reimbursement_amount': row[6],
                        'claim_status': row[7],
                        'rejection_reason': row[8],
                        'currency': row[9]
                    }
                    claims_list.append(claim_data)

            db.close()

            return JsonResponse(claims_list, safe=False)

        except Exception as e:
            print(e)
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)

@csrf_exempt
def sortUnsubmittedClaims(request):
    if request.method == 'POST':
        try:
            # Step 1: Parse user ID and sort criteria from request
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            user_id = body_data.get('id')  # Now expecting only a string
            sort = body_data.get('sort')

            # Step 2: Determine sort criteria
            sort_column = 'id' if sort == 'recent' else 'title' if sort == 'name' else 'claim_type' if sort == 'type' else None
            order = 'DESC' if sort == 'recent' or sort == 'type' else 'ASC' if sort == 'name' else 'ASC'
            if sort_column is None:
                print('Invalid sort criteria',sort)
                return JsonResponse({'error': 'Invalid sort criteria'}, status=400)

            # Step 3: Connect to DB and fetch sorted claims
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="fdmdb")
            cursor = db.cursor()

            query = f"""
                SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount, c.vendor, c.currency
                FROM claim c
                WHERE c.user_id = %s
                AND NOT EXISTS (
                    SELECT 1 FROM submitted_claim s WHERE s.claim_id = c.id
                )
                ORDER BY {sort_column} {order};
            """
            cursor.execute(query, (user_id,))
            claims = cursor.fetchall()

            # Step 4: Format data as JSON
            claims_list = []
            for row in claims:
                claim_data = {
                    'id': row[0],
                    'title': row[1],
                    'type': row[2],
                    'description': row[3],
                    'amount': row[4],
                    'vendor': row[5],
                    'currency': row[6],
                }
                claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)

        except Exception as e:
            print(e)
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)

@csrf_exempt
def sortSubmittedClaims(request): 
    if request.method == 'POST':
        try:
            # Step 1: Parse user IDs and sort criteria from request
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            user_ids = body_data.get('id')  # expecting string or list
            sort = body_data.get('sort')

            # Ensure user_ids is always a list
            if isinstance(user_ids, str):
                user_ids = [user_ids]

            # Step 2: Determine sort criteria
            # For recent claims, sort by ID (auto-incrementing primary key) since higher ID means more recent claim
            # For name, sort by title (alphabetical order)
            # For type, sort by claim_type (alphabetical order)
            sort_column = 'id' if sort == 'recent' else 'title' if sort == 'name' else 'claim_type' if sort == 'type' else None
            order = 'DESC' if sort == 'recent' or sort == 'type' else 'ASC' if sort == 'name' else 'ASC'

            if sort_column is None:
                print("issue with sort!")
                return JsonResponse({'error': 'Invalid sort criteria'}, status=400)

            # Step 3: Connect to DB and fetch sorted claims for all user IDs
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="fdmdb")
            cursor = db.cursor()

            claims_list = []
            for user_id in user_ids:
                query = f"""
                    SELECT c.id, c.title, c.vendor, c.claim_type, c.claim_desc, c.amount, 
                    s.reimbursement_amount, s.claim_status, s.rejection_reason, c.currency,
                    u.f_name, u.l_name, s.date_submitted
                    FROM claim c
                    JOIN user u on u.id = c.user_id
                    JOIN submitted_claim s ON s.claim_id = c.id
                    WHERE c.user_id = %s
                    ORDER BY {sort_column} {order};
                """
                cursor.execute(query, (user_id,))
                claims = cursor.fetchall()

                # Step 4: Format data as JSON
                for row in claims:
                    claim_data = {
                        'id': row[0],
                        'title': row[1],
                        'vendor': row[2],
                        'claim_type': row[3],
                        'claim_desc': row[4],
                        'amount': row[5],
                        'reimbursement_amount': row[6],
                        'claim_status': row[7],
                        'rejection_reason': row[8],
                        'currency': row[9],
                        'employee_name': row[10] + " " + row[11],
                        'date': row[12],
                    }
                    claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)

        except Exception as e:
            print(e)
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)

@csrf_exempt
def sortManageSubmittedClaims(request):
    if request.method == 'POST':
        try:
            # Step 1: Parse user IDs and sort criteria from request
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            user_ids = body_data.get('id')  # expecting string or list
            sort = body_data.get('sort')

            # Ensure user_ids is always a list
            if isinstance(user_ids, str):
                user_ids = [user_ids]

            # Step 2: Determine sort criteria
            # For recent claims, sort by ID (auto-incrementing primary key) since higher ID means more recent claim
            # For name, sort by title (alphabetical order)
            # For type, sort by claim_type (alphabetical order)
            sort_column = 'id' if sort == 'recent' else 'title' if sort == 'name' else 'claim_type' if sort == 'type' else None
            order = 'DESC' if sort == 'recent' or sort == 'type' else 'ASC' if sort == 'name' else 'ASC'

            if sort_column is None:
                print("issue with sort!")
                return JsonResponse({'error': 'Invalid sort criteria'}, status=400)

            # Step 3: Connect to DB and fetch sorted claims for all user IDs
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="fdmdb")
            cursor = db.cursor()

            claims_list = []
            for user_id in user_ids:
                query = f"""
                    SELECT c.id, c.title, c.vendor, c.claim_type, c.claim_desc, c.amount, 
                    s.reimbursement_amount, s.claim_status, s.rejection_reason, c.currency, s.date_submitted
                    FROM claim c
                    JOIN submitted_claim s ON s.claim_id = c.id
                    WHERE c.user_id = %s
                    AND s.claim_status = 'pending'
                    ORDER BY {sort_column} {order};
                """
                cursor.execute(query, (user_id,))
                claims = cursor.fetchall()

                # Step 4: Format data as JSON
                for row in claims:
                    claim_data = {
                        'id': row[0],
                        'title': row[1],
                        'vendor': row[2],
                        'claim_type': row[3],
                        'claim_desc': row[4],
                        'amount': row[5],
                        'reimbursement_amount': row[6],
                        'claim_status': row[7],
                        'rejection_reason': row[8],
                        'currency': row[9],
                        'date': row[10],
                    }
                    claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)

        except Exception as e:
            print(e)
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)

@csrf_exempt
def deleteClaim(request):
    if request.method == 'POST':
        try:
            # Step 1: Parse claim ID
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            claim_id = body_data.get('id')

            # Step 2: Delete claim from DB
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            cursor.execute("DELETE FROM claim WHERE id = %s", (claim_id,))
            db.commit()  # Make sure to commit changes!
            db.close()

            return JsonResponse({'message': 'Claim deleted successfully'}, status=200)
        except Exception as e:
            print(e)
            return JsonResponse({'error': str(e)}, status=400)

@csrf_exempt
def submitClaim(request):
    if request.method == 'POST':
        try:
            # Step 1: Parse claim ID
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            claim_id = body_data.get('id')

            # Step 2: Update claim status in DB
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            print("claimId: ",claim_id)
            cursor.execute("INSERT INTO submitted_claim (claim_id) VALUES (%s)", (claim_id,))

            db.commit()  # Make sure to commit changes!
            db.close()

            return JsonResponse({'message': 'Claim submitted successfully'}, status=200)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)


@csrf_exempt
def rejectClaim(request):
    if request.method == 'POST':
        try:
            # Step 1: Parse claim ID
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            claim_id = body_data.get('claimId')
            rejection_reason = body_data.get('rejection_reason')

            # Step 2: Update claim status in DB
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            cursor.execute("UPDATE submitted_claim SET claim_status = 'rejected', rejection_reason = %s WHERE claim_id = %s", (rejection_reason, claim_id))

            cursor.execute("""
                DELETE FROM claims_under_finance 
                WHERE claim_id = %s;
            """,(claim_id,))

            db.commit()  # Make sure to commit changes!
            db.close()

            return JsonResponse({'message': 'Claim rejected successfully'}, status=200)
        except Exception as e:
            print(e)
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)
    




            


# System Admins views
@csrf_exempt #for debugging purposes
def addFormData(request):
    if request.method == 'POST':
        try:
            body_unicode = request.body.decode('utf-8')
            user = json.loads(body_unicode)

             # Connecting to MySQL
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")

            # the middle man that runs mysql commands
            cursor = db.cursor()
            
            ##Setting up 2fa OTP for user
            userkey = pyotp.random_base32()

            # inserts into table user
            # #country should be separate table like role to match design
            cursor.execute("""
                INSERT INTO user (f_name, l_name, country, dob, job_role, `key`) 
                VALUES (%s, %s, %s, %s, %s, %s)
            """, (user['firstName'], user['lastName'], user['country'], user['dob'], user['role'], userkey))

            # get the last row id from the user table to preserve created user_id
            user_id = cursor.lastrowid

            # inserts into account table
            cursor.execute("INSERT INTO account (username, pass, user_id) VALUES (%s, %s, %s)", (user['username'], user['password'],user_id))
            #get account_id
            account_id = cursor.lastrowid

            #finance account should have different 
            # details
            if user['role'] == 'finance':
                finance_username = user['username'] + '_finance'
                cursor.execute("INSERT INTO account (username, pass, user_id) VALUES (%s, %s, %s)", (finance_username, user['password'],user_id))
                finance_account_id = cursor.lastrowid

            #validation on manager
            if user['manager'] == '':
                manager_id = None
            else:
                manager_id = user['manager']


            #for all create employee accounts
            cursor.execute("INSERT INTO employee_account (account_id) VALUES (%s)", (account_id,))
            employee_account_id = cursor.lastrowid

            #add employee under manager if needed
            if manager_id is not None:
                cursor.execute("INSERT INTO employees_under_manager (manager_id, employee_id) VALUES (%s, %s)", (manager_id,employee_account_id))



            #will need way to distinguish finance managers from regular managers/ currently no finance can be manager
            #add manager account
            if user['role'] == 'manager' or user['add_role'] == 'manager':
                cursor.execute("INSERT INTO manager_account (employee_id) VALUES (%s)", (employee_account_id,))

            if user['role'] == 'finance':
                cursor.execute("INSERT INTO finance_account (account_id) VALUES (%s)", (finance_account_id,))



            # Creating return message
            message = ''
            if user['role'] == 'finance':
                message = 'User ' + user['firstName'] + ' ' + user['lastName'] + ' has been added to the system as ' + user['role']+ ' with additional ' + user['add_role'] + ' role.'
            else:
                message = 'User ' + user['firstName'] + ' ' + user['lastName'] + ' has been added to the system as ' + user['role']
            db.commit()
            db.close() # DO NOT FORGET THIS
            return JsonResponse(message,safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)

@csrf_exempt
def getUsers(request):
    # Connecting to MySQL
        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
        cursor = db.cursor()

        # command that we want to execute
        cursor.execute("SELECT id, f_name, l_name FROM user WHERE f_name != 'system'")

        # data from the table. it should be like a 2D array: data[rows][cols]
        data = cursor.fetchall()
        
        if not data:
            db.close()
            #return list with message if no users found
            empty_users = [{'id': "", 'firstName': 'No users found', 'lastName': ''}]
            return JsonResponse(empty_users, safe=False)

        # create users list in JSON format
        users_list = []
        for row in data:
            user_data = {
                'id': row[0],
                'firstName': row[1],
                'lastName': row[2]
            }
            users_list.append(user_data)
        
        db.close() # DO NOT FORGET THIS
        return JsonResponse(users_list, safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)

@csrf_exempt
def getManagers(request):
    
        body_unicode = request.body.decode('utf-8')
        # Connecting to MySQL
        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
        cursor = db.cursor()

        # command that we want to execute
        cursor.execute("""
                        SELECT m.id, u.f_name, u.l_name FROM manager_account m
                       JOIN employee_account e ON m.employee_id = e.id 
                       JOIN account a ON e.account_id = a.id
                       JOIN user u ON a.user_id = u.id
                       """)

        # data from the table. it should be like a 2D array: data[rows][cols]
        data = cursor.fetchall()
        
        if not data:
            db.close()
            #return list with message if no users found
            empty_users = [{'id': '', 'firstName': 'No managers found', 'lastName': ''}]
            return JsonResponse(empty_users, safe=False)

        # create users list in JSON format
        managers_list = []
        for row in data:
            user_data = {
                'id': row[0],
                'firstName': row[1],
                'lastName': row[2]
            }
            managers_list.append(user_data)
        
        db.close() # DO NOT FORGET THIS
        return JsonResponse(managers_list, safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)
        
            
@csrf_exempt #for debugging purposes        
def editFormData(request):
    try:
        body_unicode = request.body.decode('utf-8')
        data = json.loads(body_unicode)
        user_id = data['id']
        new_role = data['role']
        new_manager = data['manager']
        new_username = data['username']
        new_password = data['password']

        print("-",user_id,"-",new_role,"-",new_manager,"-",new_username,"-",new_password)

        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
        cursor = db.cursor()

        cursor.execute("SELECT job_role FROM user WHERE id = %s", (user_id,))
        current_role = cursor.fetchone()[0]
        if new_role != "" and current_role != new_role:
            if current_role == 'finance':
                cursor.execute("""
                    DELETE account FROM account
                    JOIN finance_account ON account.id = finance_account.account_id
                    JOIN user ON account.user_id = user.id 
                    WHERE user.id = %s;
                """, (user_id,))
            elif current_role == 'manager':
                cursor.execute("""
                    DELETE manager_account FROM manager_account
                    JOIN employee_account ON manager_account.employee_id = employee_account.id
                    JOIN account ON employee_account.account_id = account.id
                    WHERE account.user_id = %s
                """, (user_id,))

            if new_role == 'manager':
                cursor.execute("""
                    SELECT employee_account.id FROM employee_account
                    JOIN account ON employee_account.account_id = account.id
                    WHERE account.user_id = %s
                """, (user_id,))
                employee_id = cursor.fetchone()[0]
                cursor.execute("INSERT INTO manager_account (employee_id) VALUES (%s)", (employee_id,))

            elif new_role == 'finance':
                finance_username = f"{new_username}_finance"
                cursor.execute("INSERT INTO account (username, pass, user_id) VALUES (%s, %s, %s)",
                               (finance_username, new_password, user_id))
                new_account_id = cursor.lastrowid
                cursor.execute("INSERT INTO finance_account (account_id) VALUES (%s)", (new_account_id,))

            cursor.execute("UPDATE user SET job_role = %s WHERE id = %s", (new_role, user_id))

        if new_username != "" and new_password != "":
            cursor.execute("""
                UPDATE account SET username = %s, pass = %s 
                WHERE user_id = %s 
                AND username NOT LIKE '%\\_finance' ESCAPE '\\'
            """, (new_username, new_password, user_id))
        elif new_username:
            cursor.execute("""
                UPDATE account SET username = %s 
                WHERE user_id = %s 
                AND username NOT LIKE '%\\_finance' ESCAPE '\\'
            """, (new_username, user_id))
        elif new_password:
            cursor.execute("""
                UPDATE account SET pass = %s 
                WHERE user_id = %s 
                AND username NOT LIKE '%\\_finance' ESCAPE '\\'
            """, (new_password, user_id))

        if new_manager != "":
            cursor.execute("""
                SELECT employee_account.id FROM employee_account
                JOIN account ON employee_account.account_id = account.id
                WHERE account.user_id = %s
            """, (user_id,))
            employee_id = cursor.fetchone()[0]


            cursor.execute("""
                INSERT INTO employees_under_manager (manager_id, employee_id) 
                VALUES (%s, %s)
                ON DUPLICATE KEY UPDATE manager_id = VALUES(manager_id)
            """, (new_manager, employee_id))

        db.commit()
        db.close()
        return JsonResponse({'status': 'success'})
    except Exception as e:
        if 'db' in locals():
            db.rollback()
            db.close()
        return JsonResponse({'status': 'failure'}, status=500)
    
#helper functions
#def updateEmployeeRole(user_id, new_role):


@csrf_exempt
def login(request):
    if request.method == "POST":
        try:
            body_unicode = request.body.decode('utf-8')
            login_data = json.loads(body_unicode) #username and password

            # Connecting to MySQL
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            print(str(login_data) + " Login data")
            #check if username and password match an account
            cursor.execute("SELECT user_id FROM account WHERE username = %s AND pass = %s", (login_data['username'], login_data['password']))
            user_id = cursor.fetchone()
            print(user_id)
            if user_id is None: #user not found
                db.close()
                return JsonResponse({'role': 'Invalid'}, status=400)
            

            #get role of user #first check if finance
            cursor.execute("SELECT id, f_name, l_name, country, job_role, `key` FROM user WHERE id = %s", (user_id,))
            user_data = cursor.fetchone()
            print(user_data)
            
            generate_qrcode(user_data[0], user_data[1], user_data[2], user_data[5])
            
            if user_data[4] == 'finance' and login_data['username'].endswith('_finance'):
                message = {'id': user_data[0], 'f_name':user_data[1], 'l_name':user_data[2], 'country':user_data[3],'role': 'finance', 'key': user_data[5]} #should return finance
            elif user_data[4] == 'finance': #Finace user not logging in with finance account
                #Get account ids of user
                print("Heere")
                cursor.execute("SELECT id FROM account WHERE user_id = %s", (user_id[0],))
                account_ids = cursor.fetchall()
                employee_account_id = account_ids[0]
                print("Employye account id: ",employee_account_id)
                #Check if manager accounts exist for this user
                cursor.execute("SELECT id FROM manager_account WHERE employee_id = (SELECT id FROM employee_account WHERE account_id = %s)", (employee_account_id,))

                manager_account = cursor.fetchone()
                print(manager_account)

                if manager_account is not None:
                    own_manager_id = manager_account[0]
                    employee_user_ids = getEmployeeUserIdsForManager(own_manager_id)
                    message = {'id': user_data[0], 'f_name':user_data[1], 'l_name':user_data[2], 'country':user_data[3],'role': 'manager', 'employee_user_ids': employee_user_ids, 'key': user_data[5]} #should return  manager
                else:
                    message = {'id': user_data[0], 'f_name':user_data[1], 'l_name':user_data[2], 'country':user_data[3],'role': 'employee', 'key': user_data[5]}
            elif user_data[4] == 'manager':
                #returns list of employee ids under this manager
                cursor.execute("""
                                SELECT manager_account.id 
                                FROM manager_account 
                                JOIN employee_account ON employee_account.id = manager_account.employee_id
                                JOIN account ON employee_account.account_id = account.id
                                WHERE account.user_id = %s
                                """, (user_id[0],))
                own_manager_id = cursor.fetchone()[0]
                employee_user_ids = getEmployeeUserIdsForManager(own_manager_id)
                message = {'id': user_data[0], 'f_name':user_data[1], 'l_name':user_data[2], 'country':user_data[3],'role': 'manager', 'employee_user_ids': employee_user_ids, 'key': user_data[5]} #should return  manager
            else:
                #
                message = {'id': user_data[0], 'f_name':user_data[1], 'l_name':user_data[2], 'country':user_data[3],'role': user_data[4], 'key': user_data[5]} #should return employee or admin

            db.close() # DO NOT FORGET THIS
            return JsonResponse(message,safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)
        except  Exception as e:
            print(e)
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse([{'error': 'Only POST requests allowed'}], safe=False, status=405)
  
  
#2FA
def generate_qrcode(user_id, f_name, l_name, user_key):
    try:
        print("Generating QR code...")
        # Check if the user already has a key
        if user_key is None:
            # Generate a new key if not provided
            user_key = pyotp.random_base32()
            # Update the database with the new key
            # Connecting to MySQL
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()
            cursor.execute("UPDATE user SET `key` = %s WHERE id = %s", (user_key,user_id))
            db.commit()
            db.close() # DO NOT FORGET THIS

        name =  f_name + " " + l_name
        # Create URI
        uri = pyotp.totp.TOTP(user_key).provisioning_uri(name=name, issuer_name="FDM Expense Application Group 1")

        # Generate QR code
        img = qrcode.make(uri)
        file_path = os.path.join(settings.BASE_DIR.parent, 'fdm-expense-app','src', 'images', 'qrcode.png')
        print(settings.BASE_DIR.parent)
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        img.save(file_path, "PNG")
        print("QR code generated and saved successfully", file_path)

        # Save QR code to file
        # filepath = os.path.join('qrcodes', "qrcode.png")
        # img_path = os.path.join(settings.MEDIA_ROOT, filepath)
        # os.makedirs(os.path.dirname(img_path), exist_ok=True)


        # print("Image path: ", img_path)
        # # with open(img_path, 'wb') as img_file:
        # #     img.save(img_file)

        # img.save(img_path, "PNG")

        # print("Image saved successfully")


        #img.save(img_path) #- Causing issues with saving the image
        #img.save(img_path, "PNG")
        # Return QR code image path
        #return JsonResponse({'key': data['key'], 'qrcode_path': filepath}, status=200)
        return
    except Exception as e:
        print(e)
        return

    #     img.save(img_path)
    #     # Return QR code image path
    #     return JsonResponse({'key': data['key']}, status=200)
    # except Exception as e:
    #     return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def check_totp(request):
    ## Should check if the OTP entered by user is valid
    body_unicode = request.body.decode('utf-8')
    data = json.loads(body_unicode)
    
    user_key = data['key']
    
    user_otp = data['otp']
    # Create TOTP object with the user's key
    totp = pyotp.TOTP(user_key)
    
    # Verify the OTP
    if totp.verify(user_otp):
        return JsonResponse({'status': 'success'}, status=200)
    else:
        return JsonResponse({'status': 'failure'}, status=400)

            
# Part of System Admins views - Needed to get employees user ids under manager
@csrf_exempt
def getEmployeeUserIdsForManager(manager_user_id):
    try:
        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
        cursor = db.cursor()

        # Step 3: Run SQL to get all employee user IDs under this managers

        #cursor.execute("""
        #    SELECT a_emp.user_id
        #    FROM user u
        #    JOIN account a ON u.id = a.user_id
        #    JOIN employee_account ea_manager ON a.id = ea_manager.account_id
        #    JOIN manager_account ma ON ma.employee_id = ea_manager.id
        #    JOIN employees_under_manager eum ON eum.manager_id = ma.id
        #    JOIN employee_account ea_emp ON eum.employee_id = ea_emp.id
        #    JOIN account a_emp ON ea_emp.account_id = a_emp.id
        #    WHERE u.id = %s """, (user_id,))


        cursor.execute("""
                       SELECT a.user_id FROM account a
                       JOIN employee_account e ON a.id = e.account_id
                       JOIN employees_under_manager em ON e.id = em.employee_id
                       AND em.manager_id = %s""",(manager_user_id,))

        employee_user_ids = [row[0] for row in cursor.fetchall()]
        db.close()

        return employee_user_ids
    except  Exception as e:
        print(e)
        return JsonResponse({'error': str(e)}, status=400)

@csrf_exempt
def deleteUser(request):
    #request should hold user id
    #delete user from user table
    try:
        body_unicode = request.body.decode('utf-8')
        data = json.loads(body_unicode)
        user_id = data['id']
        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
        cursor = db.cursor()
        cursor.execute("DELETE FROM user WHERE id = %s", (user_id,))
        #will test where it deletes from other tables for now just from user
        #but should delete from other tables as well
        db.commit()
    except Exception as e:
        db.close()
        return JsonResponse({'status': 'failure'}, status=400)

    db.close() # DO NOT FORGET THIS
    return JsonResponse({'status': 'success'},safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)

@csrf_exempt
def deleteAccount(request):
    #request should hold account id and user id
     # Connecting to MySQL
    db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
    cursor = db.cursor()
    
    #delete account from account table
    try:
        #if user has two accounts and we delete employee/manager account, should this delete finance account as well?
        #return if user has finance account
        cursor.execute("SELECT id FROM account WHWERE user_id = %s ", (request['user_id']))
        account_ids = cursor.fetchall()
        if len(account_ids) == 2:
            #check if we deleting finance account or employee/manager account
            cursor.execute("SELECT username FROM account WHERE id = %s", (request['account_id']))
            username = cursor.fetchone()
            if username[0].endswith('_finance'):
                #delete finance account
                cursor.execute("DELETE FROM account WHERE id = %s", (request['account_id']))
            else:
                #delete both accounts
                #delete employee/manager account
                cursor.execute("DELETE FROM account WHERE id = %s", (request['account_id']))
                #delete finance account
                cursor.execute("DELETE FROM account WHERE user_id = %s AND username LIKE '%_finance'", (request['user_id']))
        else:
            #delete account
            cursor.execute("DELETE FROM account WHERE id = %s", (request['account_id']))       
    
        #will test where it deletes from other tables for now just from account
        #should not remove user from user table/ 
        db.commit()
    except Exception as e:
        db.close()
        return JsonResponse({'error': str(e)}, status=400)
    
    db.close() # DO NOT FORGET THIS
    return JsonResponse('Account has been deleted',safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)

# Finance views 

@csrf_exempt
def addClaimImages(request):
    if request.method == 'POST':
        try:
            proof_file = request.FILES.get('proof')
            claim_id = request.POST.get('claim_id')

            if not proof_file or not claim_id:
                print("Image is missing?")
                return JsonResponse({'error': 'Missing proof file or claim ID'}, status=400)

            file_ext = os.path.splitext(proof_file.name)[1]
            filename = f"proof_{claim_id}_{int(time.time())}{file_ext}"

            filepath = os.path.join('proofs', filename)
            full_path = os.path.join(settings.MEDIA_ROOT, filepath)

            os.makedirs(os.path.dirname(full_path), exist_ok=True)

            with open(full_path, 'wb+') as destination:
                for chunk in proof_file.chunks():
                    destination.write(chunk)

            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()
            cursor.execute(
                "INSERT INTO proof (claim_id, proof_url) VALUES (%s, %s)",
                (claim_id, filepath)
            )
            db.commit()
            db.close()

            return JsonResponse({'message': 'Proof added successfully'}, status=200)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    return JsonResponse({'message': 'Only POST allowed'}, status=405)


@csrf_exempt
def financeClaims(request):
    if request.method == 'POST':
        try:
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            user_id = body_data.get('id')

            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            cursor.execute(
                """
                SELECT f.id FROM finance_account f
                JOIN account a ON a.id = f.account_id
                JOIN user u ON a.user_id = u.id
                WHERE u.id = %s;
                """, (user_id,)
            )
            finance_id = cursor.fetchone()[0]

            cursor.execute(
                """
                SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount, s.claim_status, 
                       s.reimbursement_amount, u.f_name, u.l_name, c.currency
                FROM claims_under_finance cf
                JOIN claim c ON cf.claim_id = c.id
                JOIN submitted_claim s ON s.claim_id = c.id
                JOIN user u ON c.user_id = u.id
                WHERE cf.finance_id = %s;
                """,
                (finance_id,)
            )
            claims = cursor.fetchall()

            claims_list = []
            for row in claims:
                claim_data = {
                    'id': row[0],
                    'title': row[1],
                    'claim_type': row[2],
                    'claim_desc': row[3],
                    'amount': row[4],
                    'claim_status': row[5],
                    'reimbursement_amount': row[6],
                    'employee_name': f"{row[7]} {row[8]}",
                    'currency': row[9],
                }
                claims_list.append(claim_data)
            db.close()
            return JsonResponse(claims_list, safe=False)
        except Exception as e:
            print(e)
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)


@csrf_exempt
def sortClaimsFinance(request):
    if request.method == 'POST':
        try:
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            user_id = body_data.get('id')
            sort = body_data.get('sort')

            sort_criteria = 'id' if sort == 'recent' else 'title' if sort == 'name' else 'claim_type' if sort == 'type' else None
            order = 'DESC' if sort == 'recent' or sort == 'type' else 'ASC' if sort == 'name' else 'ASC'

            if sort_criteria is None:
                print(sort_criteria)
                return JsonResponse({'error': 'Invalid sort criteria'}, status=400)

            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            cursor.execute("""
                SELECT f.id FROM finance_account f
                JOIN account a ON a.id = f.account_id
                WHERE a.user_id = %s
            """, (user_id,))
            finance_id = cursor.fetchone()[0]

            print(sort_criteria,"   ",order,"  ",finance_id)

            cursor.execute(
                f"""
                SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount, s.claim_status,
                       s.reimbursement_amount, u.f_name, u.l_name, c.currency, s.date_submitted,
                       c.vendor
                FROM claims_under_finance cf
                JOIN claim c ON cf.claim_id = c.id
                JOIN submitted_claim s ON s.claim_id = c.id
                JOIN user u ON c.user_id = u.id
                WHERE cf.finance_id = %s
                ORDER BY {sort_criteria} {order};
                """,
                (finance_id,)
            )
            claims = cursor.fetchall()

            claims_list = []
            for row in claims:
                claim_data = {
                    'id': row[0],
                    'title': row[1],
                    'claim_type': row[2],
                    'claim_desc': row[3],
                    'amount': row[4],
                    'claim_status': row[5],
                    'reimbursement_amount': row[6],
                    'employee_name': f"{row[7]} {row[8]}",
                    'currency': row[9],
                    'date' : row[10],
                    'vendor': row[11],
                }
                claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)
        except Exception as e:
            print(e)
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)


@csrf_exempt
def managerApproved(request):
    if request.method == 'POST':
        try:
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            claim_id = body_data.get('claimId')

            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            # getting the user_id from the claim table
            cursor.execute("SELECT user_id FROM claim WHERE id = %s", (claim_id,))
            claim_user_id = cursor.fetchone()[0]

            # Getting the country of the user
            cursor.execute("SELECT country FROM user WHERE id = %s", (claim_user_id,))
            claim_country = cursor.fetchone()[0]

            # Updating the claim status
            cursor.execute("UPDATE submitted_claim SET claim_status = 'manager_approved' WHERE claim_id = %s", (claim_id,))

            # Assign claim to a finance team member from the same country who isn't the one that made the claim
            cursor.execute(
                """
                INSERT INTO claims_under_finance (finance_id, claim_id)
                SELECT f.id, %s 
                FROM finance_account f
                JOIN account a ON f.account_id = a.id
                JOIN user u ON a.user_id = u.id
                WHERE u.id != %s 
                AND u.country = %s
                ORDER BY (
                    SELECT COUNT(*) FROM claims_under_finance cuf 
                    WHERE cuf.finance_id = f.id
                ) ASC
                LIMIT 1
                """,
                (claim_id, claim_user_id, claim_country)
            )

            db.commit()
            db.close()

            return JsonResponse({'message': 'Claim approved by manager successfully'}, status=200)
        except Exception as e:
            print(e)
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)


@csrf_exempt
def financeApproved(request):
    if request.method == 'POST':
        try:
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            claim_id = body_data.get('claimId')
            amount = body_data.get('amount')

            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            if amount == 'full':
                cursor.execute("SELECT amount FROM claim WHERE id = %s", (claim_id,))
                amount = cursor.fetchone()[0]

            cursor.execute("UPDATE submitted_claim SET claim_status = 'finance_approved', reimbursement_amount = %s WHERE claim_id = %s", (amount, claim_id))

            # here we make sure the finance member doesn't keep seeing the same thing
            cursor.execute(
                "DELETE FROM claims_under_finance WHERE claim_id = %s",
                (claim_id,)
            )

            db.commit()
            db.close()

            return JsonResponse({'message': 'Claim approved by finance successfully'}, status=200)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)


@csrf_exempt
def getImage(request):
    if request.method == 'POST':
        try:
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            claim_id = body_data.get('params').get('id')
            print("claimid: ",claim_id, " getting img")
            if not claim_id:
                return JsonResponse({'error': 'Missing claim ID'}, status=400)

            # Connect to database and get the filename
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="fdmdb")
            cursor = db.cursor()
            cursor.execute("SELECT proof_url FROM proof WHERE claim_id = %s", (claim_id,))
            result = cursor.fetchone()
            db.close()

            if not result or not result[0]:
                return JsonResponse({'error': 'Image not found in database'}, status=404)

            file_path = '/'+result[0]
            print(file_path)
            return JsonResponse({'fileUrl':file_path})

        except Exception as e:
            print("eRORRO",e)
            return JsonResponse({'error': str(e)}, status=500)

    else:
        return JsonResponse([{'error': 'Only GET requests allowed'}], safe=False, status=405)




# -----------------------------------------------------------------------------

# CSV Export Functionality
# Expected request body:
# {
#   "country": "UK",
#   "start_date": "2024-01-01",
#   "end_date": "2024-12-31"
# }

@csrf_exempt
def export_csv(request):
    if request.method == 'POST':
        try:
            # Parse JSON body
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            country = body_data.get('country')
            start_date = body_data.get('start_date')  # format: 'YYYY-MM-DD'
            end_date = body_data.get('end_date')      # format: 'YYYY-MM-DD'
            claim_type = body_data.get('claim_type')

            # Connect to database
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()
            
            if claim_type == '':
                # Query only finance_approved claims within date range and country
                cursor.execute("""
                    SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount, s.claim_status,
                        s.reimbursement_amount, u.f_name, u.l_name, c.currency
                    FROM claim c
                    JOIN submitted_claim s ON s.claim_id = c.id
                    JOIN user u ON c.user_id = u.id
                    WHERE s.claim_status = 'finance_approved'
                    AND u.country = %s
                    AND DATE(s.date_submitted) BETWEEN %s AND %s;
                """, (country, start_date, end_date))
            else:
                # Query only finance_approved claims within date range, country and claim type
                cursor.execute("""
                    SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount, s.claim_status,
                        s.reimbursement_amount, u.f_name, u.l_name, c.currency
                    FROM claim c
                    JOIN submitted_claim s ON s.claim_id = c.id
                    JOIN user u ON c.user_id = u.id
                    WHERE s.claim_status = 'finance_approved'
                    AND u.country = %s
                    AND DATE(s.date_submitted) BETWEEN %s AND %s
                    AND c.claim_type = %s;
                """, (country, start_date, end_date, claim_type))

            claims = cursor.fetchall()
            db.close()

            # Prepare CSV response
            response = HttpResponse(content_type='text/csv')
            filename = f"FinanceApprovedClaims_{country}_{start_date}_to_{end_date}_{datetime.datetime.now().strftime('%Y-%m-%d_%H-%M-%S')}.csv"
            response['Content-Disposition'] = f'attachment; filename={filename}'

            writer = csv.writer(response)
            writer.writerow([
                'ID', 'Title', 'Claim Type', 'Description', 'Amount',
                'Claim Status', 'Reimbursement Amount', 'Employee Name', 'Currency'
            ])

            for row in claims:
                writer.writerow([
                    row[0], row[1], row[2], row[3], row[4],
                    row[5], row[6], f"{row[7]} {row[8]}", row[9]
                ])

            return response

        except Exception as e:
            print(e)
            return HttpResponse(f"Error: {str(e)}", status=500)
    else:
        print("POST ONLY")
        return HttpResponse("Only POST allowed", status=405)


@csrf_exempt
def updateClaimData(request):
    if request.method == 'POST':
        try:
            # Parse request data
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            claims = body_data.get('claims', [])
            print("Received claims for update:", claims)

            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            for claim in claims:
                claim_id = claim.get('id')
                if not claim_id:
                    continue  # Skip if no ID (shouldn't happen for updates)

                # Update claim data
                cursor.execute("""
                    UPDATE claim 
                    SET 
                        title = %s,
                        vendor = %s,
                        claim_type = %s,
                        claim_desc = %s,
                        amount = %s,
                        currency = %s
                    WHERE id = %s
                """, (
                    claim.get('title', ''),
                    claim.get('vendor', ''),
                    claim.get('type', '').lower(),
                    claim.get('description', ''),
                    float(claim.get('amount', 0)),
                    claim.get('currency', 'GBP'),
                    claim_id
                ))

                # Update proof URL if it exists in the claim data
                image_url = claim.get('image')
                if image_url:
                    # First delete existing proofs for this claim
                    cursor.execute("DELETE FROM proof WHERE claim_id = %s", (claim_id,))

                    # Insert new proof (with normalized path)
                    normalized_path = image_url.replace('\\', '/')
                    cursor.execute("""
                        INSERT INTO proof (claim_id, proof_url)
                        VALUES (%s, %s)
                    """, (claim_id, normalized_path))

            db.commit()
            return JsonResponse({'success': True, 'message': 'Claims updated successfully'})

        except Exception as e:
            db.rollback()
            return JsonResponse({'error': str(e)}, status=500)

        finally:
            db.close()
    else:
        return JsonResponse({'error': 'Invalid request method'}, status=400)