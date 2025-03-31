from django.urls import path
from .views import get_template     # Import the method from api/views.py
from .views import addclaimData
from .views import addFormData
from .views import getUsers
from .views import deleteUser
from .views import login
from .views import getManagers
from .views import submitClaim
from .views import deleteClaim
from .views import getSubmittedClaims
from .views import editFormData
from .views import addClaimImages, financeClaims, sortClaimsFinance, managerApproved, financeApproved, getImage, getUnsubmittedClaims

urlpatterns = [
    path('temp/', get_template), # now frontend can use Http://LocalHost/8000/temp to use the method

    # admin
    path('addUser/', addFormData),
    path('getUsers/', getUsers),
    path('getManagers/', getManagers),
    path('editUser/', editFormData),
    path('deleteUser/', deleteUser),

    # add claims:
    path('addClaimData/',addclaimData),
    path('addClaimImages/', addClaimImages),
    path('submitClaim/', submitClaim),
    path('getUnsubmittedClaim/', ), # singular claim id

    # login
    path('login/', login),

    # Unsubmitted claims
    path('unsubmittedClaims/', getUnsubmittedClaims), # multiple cliam id
    path('deleteUnsubmittedClaim/',deleteClaim),
    path('sortUnsubmittedClaims/', ),

    # common claims methods
    path('getImage/', getImage),

    # submitted claims
    path('financeClaims/', financeClaims),
    path('submittedClaims/', getSubmittedClaims),
    path('sortClaimsFinance/', sortClaimsFinance),
    path('managerApproved/', managerApproved),
    path('financeApproved/', financeApproved),
    path('sortSubmittedClaims/', ),
    path('rejectClaim/',),
]