from django.urls import path
from .views import get_template     # Import the method from api/views.py
from .views import addclaimData
from .views import addFormData
from .views import getUsers
from .views import editFormData
from .views import addClaimImages, financeClaims, sortClaimsFinance, managerApproved, financeApproved, getImage, getUnsubmittedClaims

urlpatterns = [
    path('temp/', get_template), # now frontend can use Http://LocalHost/8000/temp to use the method
    path('addClaimData/',addclaimData),
    path('addUser/', addFormData),
    path('getUsers/', getUsers),
    path('editRole/', editFormData),
    path('addClaimImages/', addClaimImages),
    path('financeClaims/', financeClaims),
    path('sortClaimsFinance/', sortClaimsFinance),
    path('managerApproved/', managerApproved),
    path('financeApproved/', financeApproved),
    path('getImage/', getImage),
    path('unsubmittedClaims/', getUnsubmittedClaims),
]