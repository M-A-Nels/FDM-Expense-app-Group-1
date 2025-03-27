from django.shortcuts import render
from django.http import JsonResponse
import MySQLdb   # Pycharm shows that this is an error but it works fine.
import json

from django.views.decorators.csrf import csrf_exempt

# Create your views here.

#  everytime you make a new method please add the path to api/urls.py (this gives the frontend a path to use the method)
def get_template(request):
    # Connecting to MySQL
    db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="fdmdb")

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
        body_data = json.loads(body_unicode)
        claims = body_data.get('claims')
        user_id = body_data.get('user_id')

        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="fdmdb")
        cursor = db.cursor()

        claim_ids = []

        for claim in claims:
            title = claim.get('title', '')
            vendor = claim.get('vendor', '')
            claim_type = claim.get('type', '').lower()
            description = claim.get('description', '')
            amount = claim.get('amount', '')

            # Claim'id, claim_status, currency are auto-generated/default in database sql so we don't need to add them here
            cursor.execute("INSERT INTO claim (user_id, title, claim_type, claim_desc, amount) VALUES (%s, %s, %s, %s, %s)", (user_id, title, vendor, claim_type, description, amount))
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
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="fdmdb")
            cursor = db.cursor()

            # Fetch all unsubmitted claims for this user that are not already submitted (i.e. not in SubmittedClaim table)
            cursor.execute(
                """
                SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount, c.vendor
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
                    'vendor': row[5]
                }
                claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)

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
                    SELECT c.id, c.title, c.vendor, c.claim_type, c.claim_desc, c.amount, 
                        s.reimbursement_amount, s.claim_status, s.rejection_reason
                    FROM claim c
                    JOIN submitted_claim s ON s.claim_id = c.id
                    WHERE c.user_id = %s;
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
                        'rejection_reason': row[8]
                    }
                    claims_list.append(claim_data)

            db.close()

            return JsonResponse(claims_list, safe=False)

        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)


def sortUnsubmittedClaims(request):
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
            sort_column = 'id' if sort == 'Recent' else 'title' if sort == 'name' else 'claim_type' if sort == 'type' else None
            if sort_column is None:
                return JsonResponse({'error': 'Invalid sort criteria'}, status=400)

            # Step 3: Connect to DB and fetch sorted claims for all user IDs
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="fdmdb")
            cursor = db.cursor()

            # F-strings is needed to allow variable column names in SQL query
            claims_list = []
            for user_id in user_ids:
                query = f"""
                    SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount, c.vendor
                    FROM claim c
                    WHERE c.user_id = %s
                    AND NOT EXISTS (
                        SELECT 1 FROM submitted_claim s WHERE s.claim_id = c.id
                    )
                    ORDER BY {sort_column};
                """
                cursor.execute(query, (user_id,))
                claims = cursor.fetchall()

                # Step 4: Format data as JSON
                for row in claims:
                    claim_data = {
                        'id': row[0],
                        'title': row[1],
                        'type': row[2],
                        'description': row[3],
                        'amount': row[4],
                        'vendor': row[5]
                    }
                    claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)

        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)
    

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
            sort_column = 'id' if sort == 'Recent' else 'title' if sort == 'name' else 'claim_type' if sort == 'type' else None
            if sort_column is None:
                return JsonResponse({'error': 'Invalid sort criteria'}, status=400)

            # Step 3: Connect to DB and fetch sorted claims for all user IDs
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="fdmdb")
            cursor = db.cursor()

            claims_list = []
            for user_id in user_ids:
                query = f"""
                    SELECT c.id, c.title, c.vendor, c.claim_type, c.claim_desc, c.amount, 
                    s.reimbursement_amount, s.claim_status, s.rejection_reason
                    FROM claim c
                    JOIN submitted_claim s ON s.claim_id = c.id
                    WHERE c.user_id = %s
                    ORDER BY {sort_column};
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
                        'rejection_reason': row[8]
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

            cursor.execute("INSERT INTO submitted_claim (claim_id) VALUES (%s)", (claim_id,))

            db.commit()  # Make sure to commit changes!
            db.close()

            return JsonResponse({'message': 'Claim submitted successfully'}, status=200)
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

            cursor.execute("UPDATE submitted_claim SET claim_status = 'rejected', rejection_reason = %s WHERE claim_id = %s", (rejection_reason, claim_id))

            db.commit()  # Make sure to commit changes!
            db.close()

            return JsonResponse({'message': 'Claim rejected successfully'}, status=200)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)
    


            
# Part of System Admins views - Needed to get employees user ids under manager

def getEmployeeUserIdsForManager(request):
   if request.method == 'POST':
        try:
            # Step 1: Parse claim ID
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            user_id = body_data.get('id') # Manager's user ID

            # Step 2: Update claim status in DB
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            # Step 3: Run SQL to get all employee user IDs under this managers
            cursor.execute("""
                SELECT a_emp.user_id
                FROM user u
                JOIN account a ON u.id = a.user_id
                JOIN employee_account ea_manager ON a.id = ea_manager.account_id
                JOIN manager_account ma ON ma.employee_id = ea_manager.id
                JOIN employees_under_manager eum ON eum.manager_id = ma.id
                JOIN employee_account ea_emp ON eum.employee_id = ea_emp.id
                JOIN account a_emp ON ea_emp.account_id = a_emp.id
                WHERE u.id = %s
            """, (user_id,))

            employee_user_ids = [row[0] for row in cursor.fetchall()]
            db.close()

            return JsonResponse(employee_user_ids, safe=False)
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
        
        # inserts into table user 
        # #country should be separate table like role to match design
        cursor.execute("INSERT INTO user (f_name, l_name, country, dob, job_role) VALUES (%s, %s, %s, %s, %s)", (user['firstName'], user['lastName']), user['country'], user['dob'], user['role'])
        
        # get the last row id from the user table to preserve created user_id
        user_id = cursor.lastrowid
        
        # inserts into account table
        # no dob or country in database tables so left out for now but in form
        cursor.execute("INSERT INTO account (username, pass, user_id) VALUES (%s, %s, %s)", (user['username'], user['password']),user_id)
        #get account_id
        account_id = cursor.lastrowid
        
        #finance account should have different login details
        if user['role'] == 'finance':
            finance_username = user['username'] + '_finance'
            cursor.execute("INSERT INTO account (username, pass, user_id) VALUES (%s, %s, %s)", (finance_username, user['password']),user_id)
            finance_account_id = cursor.lastrowid
        
        
        
        #validation on manager
        if user['manager'] == '':
            manager_id = None
        else:
            manager_id = user['manager']
            
            
        #for all create employee accounts
        cursor.execute("INSERT INTO employee_account (account_id, manger_id) VALUES (%s, %s)", (account_id, manager_id))
        employee_account_id = cursor.lastrowid
        
        #add employee under manager if needed
        if manager_id is not None:
            cursor.execute("INSERT INTO employees_under_manager (manager_id, employee_id) VALUES (%s, %s)", (user_id, manager_id))
            
            
            
        #will need way to distinguish finance managers from regular managers/ currently no finance can be manager
        #add manager account
        if user['role'] == 'manager':
            cursor.execute("INSERT INTO manager_account (employee_id) VALUES (%s)", (employee_account_id))
            
        if user['role'] == 'finance':
            cursor.execute("INSERT INTO finance_account (account_id) VALUES (%s)", (finance_account_id))
        
    
    
        # Creating return message
        message = 'User ' + user['firstName'] + ' ' + user['lastName'] + ' has been added to the system. as a ' + user['role']
        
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
            empty_users = [{'id': -1, 'f_name': 'No users found', 'l_name': ''}]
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
        
 
def getManagers(request):
    
        body_unicode = request.body.decode('utf-8')
        user_id = json.loads(body_unicode)
        # Connecting to MySQL
        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
        cursor = db.cursor()

        # command that we want to execute
        cursor.execute("SELECT manager_account.id, user.f_name, user.l_name FROM manager_account "
                       "JOIN employee_account ON manager_account.employee_id = employee_account.id "
                       "JOIN account ON employee_account.account_id = account.id"
                       "JOIN user ON account.user_id = user.id"
                       "WHERE user.id  != $s", (user_id['id'],))

        # data from the table. it should be like a 2D array: data[rows][cols]
        data = cursor.fetchall()
        
        if not data:
            db.close()
            #return list with message if no users found
            empty_users = [{'id': -1, 'f_name': 'No managers found', 'l_name': ''}]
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
        user = json.loads(body_unicode)
        #should have user_id, role, manager_id, username, password
        
        
         # Connecting to MySQL
        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")

        # the middle man that runs mysql commands
        cursor = db.cursor()
        
        #get account_ids
        cursor.execute("SELECT id, username, pass FROM account WHERE user_id = %s", (user['id']))
        account_ids = cursor.fetchall()
        for row in account_ids:
            if row[1].endswith('_finance'):
                finance_account_id = row[0]
            else:
                account_id = row[0]
                old_username = row[1]
                old_password = row[2]
                
        cursor.execute("SELECT id FROM employee_account WHERE account_id = %s", (account_id))
        employee_account_id = cursor.fetchone()[0]
        
        #check if role has changed
        cursor.execute("SELECT job_role FROM user WHERE id = %s", (user['id']))
        old_role = cursor.fetchone()
        if old_role[0] != user['role']:
            
            #update role
            cursor.execute("UPDATE user SET job_role = %s WHERE id = %s", (user['role'], user['id']))
            
            #updating all tables
            #upgrading account permissions
            if old_role[0] == 'employee':
                if user['role'] == 'manager':
                    #create manager account
                    cursor.execute("INSERT INTO manager_account (employee_id) VALUES (%s)", (employee_account_id))
                    #no need to add to employee under manager table as no employees under yet
                elif user['role'] == 'finance':
                    #create finance login details
                    finance_username = user['username'] + '_finance'
                    #uses username and password from form
                    cursor.execute("INSERT INTO account (username, pass, user_id) VALUES (%s, %s, %s)", (finance_username, user['password']),user['id'])
                    #get account_id
                    created_finance_account_id = cursor.lastrowid
                    #insert into finance account
                    cursor.execute("INSERT INTO finance_account (account_id) VALUES (%s)", (created_finance_account_id))
            elif old_role[0] == 'manager':
                #downgrading account permissions
                if user['role'] == 'employee':
                    #remove from manager_account
                    cursor.execute("DELETE FROM manager_account WHERE employee_id = %s", (employee_account_id))
                    #remove from employees under manager should be auto as on DELETE CASCADE
                #upgrading account permissions
                elif user['role'] == 'finance':
                    #create finance login details
                    finance_username = user['username'] + '_finance'
                    #uses username and password from form
                    cursor.execute("INSERT INTO account (username, pass, user_id) VALUES (%s, %s, %s)", (finance_username, user['password']),user['id'])
                    #get account_id
                    created_finance_account_id = cursor.lastrowid
                    #insert into finance account
                    cursor.execute("INSERT INTO finance_account (account_id) VALUES (%s)", (created_finance_account_id))
            elif old_role[0] == 'finance':
                #downgrading account permissions
                #for either employee or manager should remove finance account
                cursor.execute("DELETE FROM account WHERE id = %s", (finance_account_id))
                #has on DELETE CASCADE so should remove from finance account table
                
                #would have employee account always
                #Would I need to check if manager account exists?
                if user['role'] == 'manager':
                    #check if manager account exists
                    cursor.execute("SELECT manager_account.id FROM manager_account WHERE employee_id = %s", (employee_account_id))
                    
                    manager_id = cursor.fetchone()
                    if manager_id is None:
                        #create manager account
                        cursor.execute("INSERT INTO manager_account (employee_id) VALUES (%s)", (employee_account_id))
                        
                elif user['role'] == 'employee':
                    #check if manager account exists
                    cursor.execute("SELECT manager_account.id FROM manager_account WHERE employee_id = %s", (employee_account_id))
                    manager_id = cursor.fetchone()
                    if manager_id is not None:
                        #delete manager account
                        cursor.execute("DELETE FROM manager_account WHERE employee_id = %s", (employee_account_id))
            
                    
        #check if manager has changed
        cursor.execute("SELECT manager_id FROM employee_account WHERE id = %s", (employee_account_id))
        old_manager = cursor.fetchone()
        
        #may need validation will check in tests
        
        if old_manager[0] != user['manager_id']:
            #update manager
            #get employee_account_id of user's employee account
            #update manager there
            cursor.execute("UPDATE employee_account SET manager_id = %s WHERE id = %s", (user['manager_id'], employee_account_id))
            #update employees under manager table
            #if old_manager is not None, remove from employees under manager table
            if old_manager[0] is not None:
                cursor.execute("DELETE FROM employees_under_manager WHERE manager_id = %s AND employee_id = %s", (old_manager[0], user['id']))
            #if new manager is not None, add to employees under manager table
            if user['manager_id'] != '':
                cursor.execute("INSERT INTO employees_under_manager (manager_id, employee_id) VALUES (%s, %s)", (user['manager_id'], user['id']))
        
        
        #check if username has changed
        if old_username != user['username']:
            #update username of default account
            cursor.execute("UPDATE account SET username = %s WHERE id = %s", (user['username'], account_id))
            #if user is finance should also update finance account
            if user['role'] == 'finance':
                finance_username = user['username'] + '_finance'
                cursor.execute("UPDATE account SET username = %s WHERE id = %s", (finance_username, finance_account_id))
                
        #check if password has changed
        if old_password != user['password']:
            #update password
            cursor.execute("UPDATE account SET pass = %s WHERE user_id = %s", (user['password'], user['id'])) #should update both employee and finance account
        
        
        # Creating return message
        message = 'User ' + user['id'] + ' has been updated'
        
        db.commit()
        db.close() # DO NOT FORGET THIS
        return JsonResponse(message,safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=400)
    
#helper functions
#def updateEmployeeRole(user_id, new_role):
    
    
    
def login(request):
    body_unicode = request.body.decode('utf-8')
    login_data = json.loads(body_unicode) #username and password
            
    # Connecting to MySQL
    db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
    cursor = db.cursor()
    
    #check if username and password match an account
    cursor.execute("SELECT user_id FROM account WHERE username = %s AND pass = %s", (login_data['username'], login_data['password']))
    user_id = cursor.fetchone()
    if user_id is None:
        db.close()
        return JsonResponse({'role': 'Invalid'}, status=400)
    
    #get role of user #first check if finance
    if login_data['username'].endswith('_finance'):
        message = {'role': 'finance'}
    else:
        cursor.execute("SELECT job_role FROM user WHERE id = %s", (user_id[0]))
        role = cursor.fetchone()
        message = {'role': role[0]} #should return employee or manager 
    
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
        #but should delete from other tables as well
        db.commit()
    except Exception as e:
        db.close()
        return JsonResponse({'error': str(e)}, status=400)
    
    db.close() # DO NOT FORGET THIS
    return JsonResponse('User has been deleted',safe=False)   # Safe = false is a must otherwise you cant send arrays (by default it accepts dictonary only)
    
    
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
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            claim_id = body_data.get('claimId')
            proof_url = body_data.get('proofUrl')  # URL pointing to the proof (image)

            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            cursor.execute("INSERT INTO proof (claim_id, proof_url) VALUES (%s, %s)", (claim_id, proof_url))
            db.commit()
            db.close()

            return JsonResponse({'message': 'Proof added successfully'}, status=200)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)


@csrf_exempt
def financeClaims(request):
    if request.method == 'POST':
        try:
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            finance_id = body_data.get('financeId')

            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            cursor.execute(
                """
                SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount, c.claim_status, 
                        s.reimbursement_amount, u.f_name, u.l_name
                FROM claim c
                JOIN submitted_claim s ON s.claim_id = c.id
                JOIN user u ON c.user_id = u.id
                WHERE c.claim_status = 'submitted';
                """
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
                    'employee_name': f"{row[7]} {row[8]}"
                }
                claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)


@csrf_exempt
def sortClaimsFinance(request):
    if request.method == 'POST':
        try:
            body_unicode
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            finance_id = body_data.get('financeId')
            sort_type = body_data.get('sortType')

            sort_criteria = 'id' if sort_type == 'Recent' else 'title' if sort_type == 'name' else 'claim_type' if sort_type == 'type' else None
            if sort_criteria is None:
                return JsonResponse({'error': 'Invalid sort criteria'}, status=400)

            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            cursor.execute(
                f"""
                SELECT c.id, c.title, c.claim_type, c.claim_desc, c.amount, c.claim_status, 
                        s.reimbursement_amount, u.f_name, u.l_name
                FROM claim c
                JOIN SubmittedClaim s ON s.claim_id = c.id
                JOIN user u ON c.user_id = u.id
                WHERE s.finance_id = %s
                ORDER BY {sort_criteria};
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
                    'employee_name': f"{row[7]} {row[8]}"
                }
                claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)
        except Exception as e:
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

            cursor.execute("UPDATE claim SET claim_status = 'manager approved' WHERE id = %s", (claim_id,))
            db.commit()
            db.close()

            return JsonResponse({'message': 'Claim approved by manager successfully'}, status=200)
        except Exception as e:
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

            cursor.execute("UPDATE claim SET claim_status = 'finance approved' WHERE id = %s", (claim_id,))
            cursor.execute("UPDATE SubmittedClaim SET reimbursement_amount = %s WHERE claim_id = %s", (amount, claim_id))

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
            claim_id = body_data.get('claimId')

            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="FDMDB")
            cursor = db.cursor()

            cursor.execute("SELECT proof_url FROM proof WHERE claim_id = %s", (claim_id,))
            image = cursor.fetchone()

            db.close()

            if image:
                return JsonResponse({'image': image[0]}, status=200)
            else:
                return JsonResponse({'error': 'Image not found'}, status=404)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)