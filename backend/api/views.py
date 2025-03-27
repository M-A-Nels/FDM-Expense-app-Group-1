from django.shortcuts import render
from django.http import JsonResponse
import MySQLdb   # Pycharm shows that this is an error but it works fine.
import json

from django.views.decorators.csrf import csrf_exempt

# Create your views here.

#  everytime you make a new method please add the path to api/urls.py (this gives the frontend a path to use the method)
def get_template(request):
    # Connecting to MySQL
    db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="mydatabase")

    # the middle man that runs mysql commands
    cursor = db.cursor()

    # command that we want to execute
    cursor.execute("SELECT * FROM items")

    # data from the table. it should be like a 2D array: data[rows][cols]
    data = cursor.fetchall()

    # here you would manipulate the data essentially just like ADS. Please ensure the data is in JSON format (like below)
    modified_data = []

    data_to_be_added = {
        'key1' : data[0][0],
        'key2' : data[0][1],
    }
    modified_data.append(data_to_be_added)

    db.close() # DO NOT FORGET THIS
    return JsonResponse(modified_data,safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)


def addclaimData(request):
    if request.method == 'POST':
        # Connecting to MySQL
        body_unicode = request.body.decode('utf-8')
        claims = json.loads(body_unicode)  # List of claim dictionaries

        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="mydatabase")
        cursor = db.cursor()

        claim_ids = []

        user_id = 1 # Hardcoded for now

        for claim in claims:
            title = claim.get('title', '')
            claim_type = claim.get('type', '').lower()
            description = claim.get('description', '')
            amount = claim.get('amount', '')

            # Claim'id, claim_status, currency are auto-generated/default in database sql so we don't need to add them here
            cursor.execute("INSERT INTO claim (user_id, title, claim_type, claim_desc, amount) VALUES (%s, %s, %s, %s, %s)", (user_id, title, claim_type, description, amount))
            claim_ids.append(cursor.lastrowid)

        db.commit()
        db.close()

        return JsonResponse(claim_ids, safe=False)
    else:  
        return JsonResponse({'error': 'Invalid request method'}, status=400)
    

def getUnsubmittedClaims(request):
    if request.method == 'POST':
        try:
            # Step 1: Parse user ID from request
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            user_id = body_data.get('id')

            # Step 2: Connect to DB and fetch unsubmitted claims
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="mydatabase")
            cursor = db.cursor()

            # Fetch all unsubmitted claims for this user that are not already submitted (i.e. not in SubmittedClaim table)
            cursor.execute(
                "SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount FROM claim c WHERE c.user_id = %s"
                "AND c.claim_status = 'unsubmitted AND NOT EXISTS (SELECT 1 FROM SubmittedClaim s WHERE s.claim_id = c.id );",
                (user_id,)
            )
            claims = cursor.fetchall()

            # Step 3: Format data as JSON
            claims_list = []
            for row in claims:
                claim_data = {
                    'id': row[0],
                    'title': row[1],
                    'claim_type': row[2],
                    'claim_desc': row[3],
                    'amount': row[4],
                }
                claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)

        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)

def SortedClaims(request):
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
            sort_criteria = 'id' if sort == 'Recent' else 'title' if sort == 'name' else 'claim_type' if sort == 'type' else None
            if sort_criteria is None:
                return JsonResponse({'error': 'Invalid sort criteria'}, status=400)

            # Step 3: Connect to DB and fetch sorted claims for all user IDs
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="mydatabase")
            cursor = db.cursor()

            claims_list = []
            for user_id in user_ids:
                cursor.execute(
                    """
                    SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount 
                    FROM claim c 
                    WHERE c.user_id = %s 
                    AND c.claim_status = 'unsubmitted' 
                    AND NOT EXISTS (SELECT 1 FROM SubmittedClaim s WHERE s.claim_id = c.id) 
                    ORDER BY %s;
                    """,
                    (user_id, sort_criteria)
                )
                claims = cursor.fetchall()

                # Step 4: Format data as JSON
                for row in claims:
                    claim_data = {
                        'id': row[0],
                        'title': row[1],
                        'claim_type': row[2],
                        'claim_desc': row[3],
                        'amount': row[4],
                    }
                    claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)

        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)
    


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
            return JsonResponse({'error': str(e)}, status=400)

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

            cursor.execute("INSERT INTO SubmittedClaim (claim_id) VALUES (%s)", (claim_id,))
            cursor.execute("UPDATE claim SET claim_status = 'submitted' WHERE id = %s", (claim_id,))

            db.commit()  # Make sure to commit changes!
            db.close()

            return JsonResponse({'message': 'Claim submitted successfully'}, status=200)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)
    

def getSubmittedClaims(request):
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
                    SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount, 
                           s.reimbursement_amount, c.claim_status, s.rejection_reason
                    FROM claim c
                    JOIN SubmittedClaim s ON s.claim_id = c.id
                    WHERE c.user_id = %s AND c.claim_status = 'submitted';
                    """,
                    (user_id,)
                )
                claims = cursor.fetchall()

                # Step 3: Add all claims for this user
                for row in claims:
                    claim_data = {
                        'id': row[0],
                        'title': row[1],
                        'claim_type': row[2],
                        'claim_desc': row[3],
                        'amount': row[4],
                        'reimbursement_amount': row[5],
                        'claim_status': row[6],
                        'rejection_reason': row[7]
                    }
                    claims_list.append(claim_data)

            db.close()

            return JsonResponse(claims_list, safe=False)

        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)


def approveClaim(request):
    if request.method == 'POST':
        try:
            # Step 1: Parse claim ID
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            claim_id = body_data.get('id')

            # Step 2: Update claim status in DB
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()  

            cursor.execute("UPDATE claim SET claim_status = 'approved' WHERE id = %s", (claim_id,))

            db.commit()  # Make sure to commit changes!
            db.close()

            return JsonResponse({'message': 'Claim approved successfully'}, status=200)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)
    

def rejectClaim(request):
    if request.method == 'POST':
        try:
            # Step 1: Parse claim ID
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            claim_id = body_data.get('id')
            rejection_reason = body_data.get('rejection_reason')

            # Step 2: Update claim status in DB
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            cursor.execute("UPDATE claim SET claim_status = 'rejected' WHERE id = %s", (claim_id,))
            cursor.execute("UPDATE SubmittedClaim SET rejection_reason = %s WHERE claim_id = %s", (rejection_reason, claim_id))

            db.commit()  # Make sure to commit changes!
            db.close()

            return JsonResponse({'message': 'Claim rejected successfully'}, status=200)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)
    


            


# System Admins views
@csrf_exempt #for debugging purposes
def addFormData(request):
    try:
        body_unicode = request.body.decode('utf-8')
        user = json.loads(body_unicode)
        
         # Connecting to MySQL
        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")

        # the middle man that runs mysql commands
        cursor = db.cursor()
        
        # get the manager_id from the user table based on the manager name -since database inserts ID into user
        if user['manager'] != 'None':
            cursor.execute("SELECT user_id FROM user WHERE f_name = %s AND l_name = %s", (user['manager'].split()[0], user['manager'].split()[1]))
            manager = cursor.fetchone()
            if manager is None:
                return JsonResponse({'error': 'Manager not found'}, status=400)
            manager_id = manager[0]
            
        else:
            manager_id = None        

        # inserts into table user 
        # #country should be separate table like role to match design
        cursor.execute("INSERT INTO user (f_name, l_name, country, dob, manager_id) VALUES (%s, %s, %s, %s, %s)", (user['firstName'], user['lastName']), user['country'], user['dob'], manager_id)
        
        # get the last row id from the user table to preserve created user_id
        user_id = cursor.lastrowid
        
        # get the role_id from the role table based on the role_name
        cursor.execute("SELECT id FROM role WHERE role_name = %s", (user['role'],))
        role_id = cursor.fetchone()[0]
        
          # inserts into user_role table
        cursor.execute("INSERT INTO user_role (user_id, role_id) VALUES (%s, %s)", (user_id, role_id))
        
        # inserts into account table
        # no dob or country in database tables so left out for now but in form
        cursor.execute("INSERT INTO account (user_id, email, user_password) VALUES (%s, %s, %s)", (user_id, user['username'], user['password']))
        #Would I need validation on username?
        
        # if role is finance, create employee account as wel;
        if user['role'] == 'finance':
            cursor.execute("SELECT id FROM role WHERE role_name = 'employee's")
            employee_role_id = cursor.fetchone()[0]
            #create new account
            #temp values for now #would this be same as finance account?
            username = 'temporary'
            password = 'password'
            cursor.execute("INSERT INTO account (user_id, email, user_password) VALUES (%s, %s, %s)", (user_id, username, password))
            #inserts new role
            cursor.execute("INSERT INTO user_role (user_id, role id) VALUES (%s, %s)", (user_id, employee_role_id))
    
        # Creating return message
        message = 'User ' + user['firstName'] + ' ' + user['lastName'] + ' has been added to the system. as a ' + user['role']
        if user['manager'] != 'None':
            message = message + ' under ' + user['manager']
        
        db.commit()
        db.close() # DO NOT FORGET THIS
        return JsonResponse(message,safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=400)
    
    
def getUsers(request):
    # Connecting to MySQL
        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
        cursor = db.cursor()

        # command that we want to execute
        cursor.execute("SELECT id, f_name, l_name FROM user")

        # data from the table. it should be like a 2D array: data[rows][cols]
        data = cursor.fetchall()
        
        if not data:
            db.close()
            #return list with message if no users found
            #should I set up like this to match map
            # empty_users = []
            # empty_users.append(id: 0, f_name: 'No users found', l_name: '')
            # return JsonResponse(empty_users, safe=False)
            return JsonResponse(['No users found'], safe=False)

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
        
@csrf_exempt #for debugging purposes        
def editFormData(request):
    try:
        body_unicode = request.body.decode('utf-8')
        user = json.loads(body_unicode)
        #should have id, chosen role
        
        
         # Connecting to MySQL
        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")

        # the middle man that runs mysql commands
        cursor = db.cursor()
        
        #know user exists as retreived from database, know role exists
        
        # get the role_id from the role table based on the role_name
        cursor.execute("SELECT id FROM role WHERE role_name = %s", (user['role'],))
        role_id = cursor.fetchone()[0]
        
        #if role is updated to finance should this create new finance account as they have different logins
        if user['role'] == 'finance':
            #create new account
            #temp values for now
            username = 'temporary'
            password = 'password'
            cursor.execute("INSERT INTO account (user_id, email, user_password) VALUES (%s, %s, %s)", (user['id'], username, password))
            #inserts new role
            cursor.execute("INSERT INTO user_role (user_id, role id) VALUES (%s, %s)", (user['id'], role_id))
        else:
            #get current role
            cursor.execute("Select role_id user_role where user_id = %s",(user['id']))
            current_role = cursor.fetchall()
            if len(current_role) > 1:
                #finance 
                #should delete finance account or remove password? not sure
                #How to tell difference between accounts??
                #nothing safe for now
                print()
                cursor.execute("UPDATE user_role SET role_id = %s WHERE user_id = %s", (role_id, user['id']))
            else:
                # update user_role table
                cursor.execute("UPDATE user_role SET role_id = %s WHERE user_id = %s", (role_id, user['id']))
        
        
        
        
        # Creating return message
        message = 'User ' + user['id'] + ' has been updated to the system as a ' + user['role']
        
        db.commit()
        db.close() # DO NOT FORGET THIS
        return JsonResponse(message,safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=400)
    
    
def login(request):
    body_unicode = request.body.decode('utf-8')
    login_data = json.loads(body_unicode)
            
    # Connecting to MySQL
    db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
    cursor = db.cursor()
    
    #check if user exists
    cursor.execute("SELECT user_id FROM account WHERE email = %s AND user_password = %s", (login_data['username'], login_data['password']))
    user_id = cursor.fetchone()
    if user_id is None:
        return JsonResponse({'error': 'User not found Incorrect username or password'}, status=400)
    
    #get user information
    cursor.execute("SELECT f_name, l_name FROM user WHERE user_id = %s", (user_id[0]))
    user = cursor.fetchone()
    
    #get user role
    cursor.execute("SELECT role_name FROM role WHERE id = (SELECT role_id FROM user_role WHERE user_id = %s)", (user_id[0]))
    role = cursor.fetchone()
    
    # Creating return message JSON
    message = {
        'id': user_id[0],
        'firstName': user[0],
        'lastName': user[1],
        'role': role[0]
    }
    
    db.close() # DO NOT FORGET THIS
    return JsonResponse(message,safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)
    
def deleteUser(request):
    #request should hold user id
     # Connecting to MySQL
    db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
    cursor = db.cursor()
    
    #delete user from user table
    try:
        cursor.execute("DELETE FROM user WHERE user_id = %s", (request['id']))
        #will test where it deletes from other tables for now just from user
        #but should delete from account and user_role
        db.commit()
    except Exception as e:
        db.close()
        return JsonResponse({'error': str(e)}, status=400)
    
    db.close() # DO NOT FORGET THIS
    return JsonResponse('User has been deleted',safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)
    
    
def deleteAccount(request):
    #request should hold user id , when table updated should also hold some reference to specific account
     # Connecting to MySQL
    db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
    cursor = db.cursor()
    
    #delete account from account table
    try:
        cursor.execute("DELETE FROM account WHERE user_id = %s", (request['id']))
        #will test where it deletes from other tables for now just from account
        #should not remove user from user table/ if removing finance account should remove role but not user
        db.commit()
    except Exception as e:
        db.close()
        return JsonResponse({'error': str(e)}, status=400)
    
    db.close() # DO NOT FORGET THIS
    return JsonResponse('Account has been deleted',safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)