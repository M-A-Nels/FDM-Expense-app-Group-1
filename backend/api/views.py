from django.shortcuts import render
from django.http import JsonResponse
import MySQLdb   # Pycharm shows that this is an error but it works fine.
import json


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
            cursor.execute("INSERT INTO claim (user_id, title, claim_type, claim_desc, amount) VALUES (%s, %s, %s, %s, %s)", (title, claim_type, description, amount))
            claim_ids.append(cursor.lastrowid)

        db.commit()
        db.close()

        return JsonResponse(claim_ids, safe=False)
    else:  
        return JsonResponse({'error': 'Invalid request method'}, status=400)
    
#def addClaimImages(request)

def unSubmittedClaims(request):
    if request.method == 'POST':
        try:
            # Step 1: Parse user ID from request
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            user_id = body_data.get('id')

            # Step 2: Connect to DB and fetch unsubmitted claims
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="mydatabase")
            cursor = db.cursor()

            cursor.execute(
                "SELECT id, title, claim_type, claim_desc, amount, currency FROM claim WHERE user_id = %s AND claim_status = 'unsubmitted'",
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
                    'currency': row[5]
                }
                claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)

        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)

def getSortedClaims(request):
    if request.method == 'POST':
        try:
            # Step 1: Parse user ID from request
            body_unicode = request.body.decode('utf-8')
            body_data = json.loads(body_unicode)
            user_id = body_data.get('id')
            sort = body_data.get('sort')

            # Step 2: Determine sort criteria
            # Added date_created as a sort criteria although it is not an attribute of unsubmitted claim in DB SQ for now, can be changed later
            sort_criteria = 'date_created' if sort == 'Recent' else 'title' if sort == 'name' else 'claim_type' if sort == 'type' else None

            # Step 2: Connect to DB and fetch sorted claims
            db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="", db="mydatabase")
            cursor = db.cursor()
            
            if sort_criteria is None:
                return JsonResponse({'error': 'Invalid sort criteria'}, status=400)
            
            cursor.execute(
                "SELECT id, title, claim_type, claim_desc, amount, currency FROM claim WHERE user_id = %s claim_status = 'unsubmitted' ORDER BY %s",
                (user_id, sort_criteria)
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
                    'currency': row[5]
                }
                claims_list.append(claim_data)

            db.close()
            return JsonResponse(claims_list, safe=False)
        
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    else:
        return JsonResponse({'message': 'Only POST allowed'}, status=405)
    


