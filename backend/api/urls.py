from django.urls import path
from django.conf import settings
from django.conf.urls.static import static
from .views import (
    get_template, addclaimData, addFormData, getUsers, deleteUser, login,
    getManagers, submitClaim, deleteClaim, editFormData,
    addClaimImages, financeClaims, sortClaimsFinance, managerApproved,
    financeApproved, getImage, getUnsubmittedClaims, getSingularUnsubmittedClaim,
    sortUnsubmittedClaims, rejectClaim, sortSubmittedClaims, getManageSubmittedClaims, export_csv,
    sortManageSubmittedClaims, generate_qrcode, check_totp
)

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
    path('getUnsubmittedClaim/', getSingularUnsubmittedClaim), # singular claim id

    # login
    path('login/', login),
    
    # 2FA
    path('generate_qrcode/', generate_qrcode),
    path('check_totp/', check_totp),

    # Unsubmitted claims
    path('unsubmittedClaims/', getUnsubmittedClaims), # multiple cliam id
    path('deleteUnsubmittedClaim/',deleteClaim),
    path('sortUnsubmittedClaims/', sortUnsubmittedClaims),

    # common claims methods
    path('getImage/', getImage),

    # submitted claims
    path('financeClaims/', financeClaims), ## cjc
    path('sortClaimsFinance/', sortClaimsFinance), ## needs
    path('managerApproved/', managerApproved), ## needs fixing, needs to changed status from submitted claims table and it needs to assign this to the finance department fairly (also has to be assigned to the same country's finance teams member)
    path('financeApproved/', financeApproved), ## needs fixing, needs to match the new DB
    path('sortSubmittedClaims/', sortSubmittedClaims),
    path('rejectClaim/',rejectClaim),

    # manager
    path('getManageSubmittedClaims/',getManageSubmittedClaims),
    path('sortManageSubmittedClaims/',sortManageSubmittedClaims),
    # export methods
    path('export_csv/', export_csv), # export csv for finance team

]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)