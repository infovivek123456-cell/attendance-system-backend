# Backend (Express + MongoDB)

Environment variables required in a `.env` file:

```
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/app_test_1
JWT_SECRET=replace_with_strong_secret
JWT_EXPIRES_IN=7d
```

Scripts:

- `npm run dev` – start with nodemon
- `npm start` – start server

Endpoints:

- `POST /api/auth/register` – { name, email, password }
- `POST /api/auth/login` – { email, password } -> { token, user }
- `GET /api/auth/me` – Authorization: Bearer <token>



