# Frontend API Contract (v1)

Base URL: `http://localhost:5000/api/v1` Auth: `Authorization: Bearer <token>`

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
- `400` Bad Request — missing/invalid fields
- `409` Conflict — duplicate email or username
- `500` Internal Server Error — unhandled failure
