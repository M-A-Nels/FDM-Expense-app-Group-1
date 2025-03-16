from django.shortcuts import render
from django.http import JsonResponse
import MySQLdb   # Pycharm shows that this is an error but it works fine.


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

def add_claim_data(request):
    return None