from django.urls import path
from .views import get_template     # Import the method from api/views.py
from .views import addclaimData
from .views import addFormData
from .views import getUsers
from .views import editFormData
from .views import deleteUser
from .views import deleteAccount
from .views import login
from .views import getUnsubmittedClaims
from .views import getManagers
from .views import submitClaim
from .views import deleteClaim
from .views import getSubmittedClaims
from .views import editFormData
from .views import addClaimImages, financeClaims, sortClaimsFinance, managerApproved, financeApproved, getImage, getUnsubmittedClaims

urlpatterns = [
    path('temp/', get_template), # now frontend can use Http://LocalHost/8000/temp to use the method
    path('addClaimData/',addclaimData),
    
    path('addUser/', addFormData),
    path('getUsers/', getUsers),
    path('editUser/', editFormData),
    path('getManagers/', getManagers),
    path('deleteUser/', deleteUser),
    path('deleteAccount/', deleteAccount),
    path('login/', login),
    
    path('sumbitClaim/', submitClaim),
    path('deleteClaim/', deleteClaim),
    path('submittedClaims/', getSubmittedClaims),
    path('addClaimImages/', addClaimImages),
    path('financeClaims/', financeClaims),
    path('sortClaimsFinance/', sortClaimsFinance),
    path('sortClaims/', ),
    path('managerApproved/', managerApproved),
    path('financeApproved/', financeApproved),
    path('getImage/', getImage),
    path('unsubmittedClaims/', getUnsubmittedClaims),
    path('getUnsubmittedClaim/', )
]