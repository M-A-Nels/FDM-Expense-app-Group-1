from django.urls import path
from .views import get_template     # Import the method from api/views.py
from .views import addclaimData
from .views import addFormData
from .views import getUsers
from .views import addFormData
from .views import editFormData
from .views import deleteUser
from .views import deleteAccount
from .views import login
from .views import getUnsubmittedClaims
from .views import SortedClaims
from .views import submitClaim
from .views import deleteClaim
from .views import getSubmittedClaims

urlpatterns = [
    path('temp/', get_template), # now frontend can use Http://LocalHost/8000/temp to use the method
    path('addClaimData/',addclaimData),
    path('addUser/', addFormData),
    path('getUsers/', getUsers),
    path('editRole/', editFormData),
    path('deleteUser/', deleteUser),
    path('deleteAccount/', deleteAccount),
    path('login/', login),
    path('unsubmittedClaims/', getUnsubmittedClaims),
    path('sortClaims/', SortedClaims),
    path('sumbitClaim/', submitClaim),
    path('deleteClaim/', deleteClaim),
    path('financeClaims/', ),
    path('submittedClaims/', getSubmittedClaims)
]