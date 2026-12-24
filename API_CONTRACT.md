# Frontend API Contract (v1)

Base URL: `http://localhost:5000/api/v1` Auth: `Authorization: Bearer <token>`

---

---

## Route Directory

| Module                | Base Path | Action                                  |
| :-------------------- | :-------- | :-------------------------------------- |
| Authentication Routes | `/auth`   | [View Routes →](#authentication-routes) |

---

---

## Authentication Routes

### `POST auth/register`

**Request Body:**

```json
{
  "username": "testuser",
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
  "verificationToken:": "EMAIL_VERIFICATION_TOKEN"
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

**Request Body:**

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

### `POST auth/register-staf`

**Request Body:**

`Authorization: Bearer <accessToken>`

<details>
<summary>Status codes & example error response</summary>

- `200` Created — Staff account created and activation email sent
- `400` Bad Request — Missing/invalid fields, short password, or invalid role
- `401` Unauthorized — Missing, invalid, or expired access token
- `403`Forbidden — Caller is not super_admin or account is deactivated
- `409`Conflict — Staff email already exists
- `500` Internal Server Error — Unhandled failure
</details>

---

---
