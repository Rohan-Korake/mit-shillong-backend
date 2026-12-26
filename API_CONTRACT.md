# Frontend API Contract (v1)

**Base URL:** `http://localhost:5000/api/v1`

**Headers:** `Authorization: Bearer <accessToken>`

---

---

## Route Directory

| Module                 | Base Path | Action                                   |
| :--------------------- | :-------- | :--------------------------------------- |
| Authentication Routes  | `/auth`   | [View Routes →](#authentication-routes)  |
| Lead Management Routes | `/leads`  | [View Routes →](#lead-management-routes) |

---

---

## Authentication Routes

### `POST auth/register`

**Request Body:**

```json
{
  "fullName": "test user",
  "email": "testuser@example.com",
  "password": "TestPass123"
}
```

<details>
<summary>Status codes & example error response</summary>

- `201` Created — account created, verification email queued
- `400` Bad Request — Missing/Invalid fields
- `409` Conflict — duplicate email or username
- `500` Internal Server Error — unhandled failure
</details>

---

### `POST auth/login`

**Request Body:**

```json
{
  "email": "testuser@example.com",
  "password": "TestPass123"
}
```

<details>
<summary>Status codes & example error response</summary>

- `200` OK — Login successful
- `400` Bad Request — Missing fields
- `401` Unauthorized — Invalid credentials
- `403` Forbidden — Account is deactivated
- `403` Forbidden — Email not verified (data: { requiresEmailVerification: true })
- `429` Too Many Requests — Rate limit exceeded
- `500` Internal Server Error — Unhandled failure
</details>

---

### `POST auth/verify-email`

**Request Body:**

```json
{
  "token  :": "EMAIL_VERIFICATION_TOKEN"
}
```

<details>
<summary>Status codes & example error response</summary>

- `200` OK — Email verification successful
- `400` Bad Request — Missing fields
- `401` Unauthorized — Invalid/expired token
- `500` Internal Server Error — Unhandled failure
</details>

---

### `POST auth/resend-email`

**Request Body:**

```json
{
  "email": "testuser@example.com"
}
```

<details>
<summary>Status codes & example error response</summary>

- `200` OK — Verification Email sent successfully
- `400` Bad Request — Missing fields
- `503` Internal Server Error — Unhandled failure
</details>

---

### `POST auth/refresh-token`

**Headers:** `Content-Type: application/json`

**Request Body:** _(optional if `refreshToken` cookie is sent)_

```json
{
  "refreshToken": "your_refresh_token"
}
```

<details>
<summary>Status codes & example error response</summary>

- `200` OK — Access token refreshed successfully
- `401` Bad Request — Missing fields
- `500` Internal Server Error — Refresh token secret is not configured
</details>

---

### `POST auth/forgot-password`

**Request Body:**

```json
{
  "email": "testuser@example.com"
}
```

<details>
<summary>Status codes & example error response</summary>

- `200` OK — Access token refreshed successfully
- `400` Bad Request — Missing fields
- `500` Internal Server Error
</details>

---

### `POST auth/reset-password`

**Request Body:**

```json
{
  "token": "RESET_TOKEN_FROM_EMAIL",
  "newPassword": "NewPass123"
}
```

<details>
<summary>Status codes & example error response</summary>

- `200` OK — Access token refreshed successfully
- `400` Bad Request — Missing fields
- `401` Password Length — Password must be at least 8 characters
- `402` Invalid/Expired Token — Invalid or expired reset token
- `500` Internal Server Error
</details>

---

### `GET auth/me`

**Request Body:**

`Authorization: Bearer <accessToken>`

<details>
<summary>Status codes & example error response</summary>

- `200` OK — Current user profile returned
- `401` Unauthorized — Missing, invalid, or expired access token
- `403` Forbidden — Account is deactivated
- `404` Not Found — User not found
- `500` Internal Server Error — Unhandled failure
</details>

---

### `POST auth/logout`

**Request Body:**

`Authorization: Bearer <accessToken>`

<details>
<summary>Status codes & example error response</summary>

- `200` OK — Logged out successfully (refresh token revoked & cookies cleared)
- `401` Unauthorized — Missing, invalid, or expired access token
- `500` Internal Server Error — Unhandled failure
</details>

---

### `POST auth/register-staff`

**Request Body:**

```json
{
  "fullName": "Staff Tester",
  "email": "staff@example.com",
  "password": "StrongPassword@123",
  "role": "counsellor",
  "department": "Admissions",
  "programScope": ["B.Tech CSE", "BCA"]
}
```

<details>
<summary>Status codes & example error response</summary>

- `200` Created — Staff account created and activation email sent
- `400` Bad Request — Missing/invalid fields, short password, or invalid role
- `401` Unauthorized — Missing, invalid, or expired access token
- `403` Forbidden — Caller is not super_admin or account is deactivated
- `409` Conflict — Staff email already exists
- `500` Internal Server Error — Unhandled failure
</details>

---

---

## Lead Management Routes

### `POST leads/`

**Request Body:**

```json
{
  "fullName": "Lead Tester",
  "email": "testlead@example.com",
  "phone": "+919000000001",
  "programInterested": "B.Tech CSE",
  "source": "google_ads",
  "campaignId": "676a1f2c9b1e4d0012a34567",
  "assignedCounsellor": "676a1f2c9b1e4d0012a34568",
  "nextFollowUpAt": "2026-12-28T10:30:00.000Z",
  "notes": "Test lead note"
}
```

<details>
<summary>Status codes & example error response</summary>

- `201` Created — Lead created successfully
- `400` Bad Request — Missing or invalid required fields
- `403` Forbidden — Caller lacks required role
- `409` Conflict — Duplicate lead for the same email and program
- `500` Internal Server Error — Unhandled failure
</details>

---

### `GET leads/`

**Query Params (optional):** `?page=1&limit=20`

<details>
<summary>Status codes & example response</summary>

- `200` OK — Leads retrieved successfully
- `401` Unauthorized — Missing, invalid, or expired access token
- `403` Forbidden — Account is deactivated
- `500` Internal Server Error — Unhandled failure
</details>

---

### `GET leads/search`

**Query Params (all optional):**
`?q=testlead&stage=new&source=google_ads&programInterested=B.Tech&campaignId=676a1f2c9b1e4d0012a34567&assignedCounsellor=676a1f2c9b1e4d0012a34568&isLocked=false&nextFollowUpFrom=2026-12-01T00:00:00.000Z&nextFollowUpTo=2026-12-31T23:59:59.999Z&page=1&limit=20`

<details>
<summary>Status codes & example response</summary>

- `200` OK — Leads search completed successfully
- `400` Bad Request — Invalid query filter (e.g., invalid date)
- `401` Unauthorized — Missing, invalid, or expired access token
- `403` Forbidden — Account is deactivated or lacks required role
- `500` Internal Server Error — Unhandled failure
</details>

---

### `GET leads/:id`

**Path Params:** `:id`

<details>
<summary>Status codes & example response</summary>

- `200` OK — Lead retrieved successfully
- `400` Bad Request — Invalid lead ID format
- `401` Unauthorized — Missing, invalid, or expired access token
- `403` Forbidden — Account is deactivated or counsellor lacks access to this lead
- `404` Not Found — Lead not found
- `500` Internal Server Error — Unhandled failure
</details>

---

### `PUT leads/:id`

**Path Params:** `:id`

```json
{
  "fullName": "Lead Tester Updated",
  "email": "testlead@example.com",
  "phone": "+919000000002",
  "programInterested": "B.Tech CSE",
  "source": "walk_in",
  "campaignId": "676a1f2c9b1e4d0012a34567",
  "assignedCounsellor": "676a1f2c9b1e4d0012a34568",
  "lastContactedAt": "2026-12-25T12:41:00.000Z",
  "nextFollowUpAt": "2026-12-30T15:00:00.000Z",
  "notes": "Updated test lead note"
}
```

<details>
<summary>Status codes & example response</summary>

- `200` OK — Lead updated successfully
- `400` Bad Request — Invalid lead ID format or empty required fields
- `401` Unauthorized — Missing, invalid, or expired access token
- `403` Forbidden — Account is deactivated or caller lacks access to this lead
- `404` Not Found — Lead not found
- `409` Conflict — Another lead with this email and program already exists
- `423` Locked — Lead is locked and cannot be modified
- `500` Internal Server Error — Unhandled failure
</details>

---

### `DELETE leads/:id`

**Path Params:** `:id`

<details>
<summary>Status codes & example error response</summary>

- `200` OK — Lead deleted successfully
- `400` Bad Request — Invalid lead ID format
- `401` Unauthorized — Missing, invalid, or expired access token
- `403` Forbidden — Account is deactivated or caller lacks delete permission
- `404` Not Found — Lead not found
- `423` Locked — Lead is locked and cannot be deleted
- `500` Internal Server Error — Unhandled failure

</details>

---

### `PATCH leads/:id/stage`

**Path Params:** `:id`

**Request Body:**

```json
{
  "stage": "contacted",
  "remarks": "Spoke with lead over phone",
  "rejectionReason": ""
}
```

<details>
<summary>Status codes & example error response</summary>

- `200` OK — Lead stage updated and history entry recorded
- `400` Bad Request — Invalid lead ID, invalid stage, or missing rejectionReason when rejecting
- `401` Unauthorized — Missing, invalid, or expired access token
- `403` Forbidden — Account is deactivated or caller lacks access to this lead
- `404` Not Found — Lead not found
- `409` Conflict — Lead is already in the requested stage
- `423` Locked — Lead is locked and its stage cannot be modified
- `500` Internal Server Error — Unhandled failure
</details>

---

### `GET leads/:id/history`

**Path Params:** `:id`

**Query Params (optional):** `?page=1&limit=20`

<details>
<summary>Status codes & example response</summary>

- `200` OK — Lead stage history retrieved successfully
- `400` Bad Request — Invalid lead ID format
- `401` Unauthorized — Missing, invalid, or expired access token
- `403` Forbidden — Account is deactivated or caller lacks access to this lead
- `404` Not Found — Lead not found
- `500` Internal Server Error — Unhandled failure
</details>

---

### `GET leads/:id/follow-ups`

**Path Params:** `:id`

**Query Params (optional):** `?status=pending&page=1&limit=20`

<details>
<summary>Status codes & example response</summary>

- `200` OK — Lead follow-ups retrieved successfully
- `400` Bad Request — Invalid lead ID format
- `401` Unauthorized — Missing, invalid, or expired access token
- `403` Forbidden — Account is deactivated or caller lacks access to this lead
- `404` Not Found — Lead not found
- `500` Internal Server Error — Unhandled failure
</details>

---
