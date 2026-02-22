# API ENDPOINTS SUMMARY

## Authentication Endpoints
### Register
- **POST** `/api/auth/register`
- Body: `{ email, username, password, firstName?, lastName? }`
- Returns: `{ user, accessToken, refreshToken }`

### Login
- **POST** `/api/auth/login`
- Body: `{ email, password }`
- Returns: `{ user, accessToken, refreshToken }`

### Logout
- **POST** `/api/auth/logout`
- Auth: Required
- Returns: `{ message }`

### Refresh Token
- **POST** `/api/auth/refresh-token`
- Body: `{ refreshToken }`
- Returns: `{ accessToken }`

### Verify Email
- **POST** `/api/auth/verify-email`
- Body: `{ token }`

### Request Password Reset
- **POST** `/api/auth/request-password-reset`
- Body: `{ email }`
- Returns: `{ resetToken }`

### Reset Password
- **POST** `/api/auth/reset-password`
- Body: `{ resetToken, newPassword }`

---

## Job Endpoints
### Create Job
- **POST** `/api/jobs`
- Auth: Required (EMPLOYER)
- Body: `{ title, description, instructions, category, skillTags, budgetPerWorker, workersRequired, deadline, proofType }`
- Returns: Job object

### List Jobs
- **GET** `/api/jobs`
- Query: `?category=xxx&minBudget=xxx&page=1&limit=20`
- Returns: `{ jobs, pagination }`

### Get Job
- **GET** `/api/jobs/{id}`
- Returns: Job object with submissions

### Submit Job Proof
- **POST** `/api/jobs/{jobId}/submit`
- Auth: Required (WORKER)
- Body: `{ submissionText?, submissionImages?, submissionLink? }`
- Returns: Submission object

### Approve Submission
- **POST** `/api/jobs/{jobId}/submissions/{workerId}/approve`
- Auth: Required (EMPLOYER)
- Returns: Submission object

### Reject Submission
- **POST** `/api/jobs/{jobId}/submissions/{workerId}/reject`
- Auth: Required (EMPLOYER)
- Body: `{ reason }`
- Returns: Submission object

### Complete Job
- **POST** `/api/jobs/{jobId}/complete`
- Auth: Required (EMPLOYER)
- Returns: Job object

---

## Wallet Endpoints
### Get Balance
- **GET** `/api/wallet/balance`
- Auth: Required
- Returns: `{ walletBalance, totalEarnings, totalSpent }`

### Deposit Funds
- **POST** `/api/wallet/deposit`
- Auth: Required
- Body: `{ amount, paymentMethodId }`
- Returns: `{ newBalance }`

### Request Withdrawal
- **POST** `/api/wallet/withdraw`
- Auth: Required
- Body: `{ amount, bankDetails }`
- Returns: WithdrawalRequest object

### Get Transactions
- **GET** `/api/wallet/transactions`
- Auth: Required
- Query: `?page=1&limit=20`
- Returns: `{ transactions, pagination }`

---

## User Endpoints
### Get Profile
- **GET** `/api/users/profile`
- Auth: Required
- Returns: User object

### Update Profile
- **PUT** `/api/users/profile`
- Auth: Required
- Body: `{ firstName?, lastName?, bio?, avatar?, country?, city? }`
- Returns: User object

### Get Referral Code
- **GET** `/api/users/referral`
- Auth: Required
- Returns: `{ referralCode, totalReferralEarnings }`

### Apply Referral Code
- **POST** `/api/users/referral/apply`
- Auth: Required
- Body: `{ referralCode }`

### Enable 2FA
- **POST** `/api/users/2fa/enable`
- Auth: Required
- Body: `{ secret }`

### Disable 2FA
- **POST** `/api/users/2fa/disable`
- Auth: Required

### Get Activity Log
- **GET** `/api/users/activity-log`
- Auth: Required
- Query: `?page=1&limit=20`
- Returns: `{ logs, pagination }`

---

## Admin Endpoints (Auth Required + ADMIN/SUPER_ADMIN role)

### Dashboard Stats
- **GET** `/api/admin/dashboard`
- Returns: `{ totalUsers, activeJobs, pendingWithdrawals, platformSettings }`

### List All Users
- **GET** `/api/admin/users`
- Query: `?page=1&limit=20`
- Returns: `{ users, pagination }`

### Get Pending Jobs
- **GET** `/api/admin/jobs/pending`
- Query: `?page=1&limit=20`
- Returns: `{ jobs, pagination }`

### Approve Job
- **POST** `/api/admin/jobs/{jobId}/approve`

### Reject Job
- **POST** `/api/admin/jobs/{jobId}/reject`
- Body: `{ reason }`

### Get Pending Withdrawals
- **GET** `/api/admin/withdrawals/pending`
- Returns: `{ withdrawals, pagination }`

### Approve Withdrawal
- **POST** `/api/admin/withdrawals/{withdrawalId}/approve`

### Reject Withdrawal
- **POST** `/api/admin/withdrawals/{withdrawalId}/reject`
- Body: `{ reason }`

### Update Platform Settings
- **PUT** `/api/admin/settings`
- Body: `{ commissionPercentage?, withdrawalFee?, minWithdrawal?, maxWithdrawal? }`

### Get Analytics
- **GET** `/api/admin/analytics`
- Returns: `{ transactions, topWorkers, topEmployers }`

---

## Response Format

### Success
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error
```json
{
  "success": false,
  "message": "Error message",
  "error": "Error details"
}
```

## Status Codes
- **200**: OK
- **201**: Created
- **400**: Bad Request
- **401**: Unauthorized
- **403**: Forbidden
- **404**: Not Found
- **409**: Conflict
- **500**: Internal Server Error
