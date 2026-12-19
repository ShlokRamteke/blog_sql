# blog_sql

A full-stack blog application built with **React + Vite** on the frontend and **Express + MySQL** on the backend. Users can browse posts by category, read individual posts, and register or log in to write, edit, and delete their own posts with a rich-text editor and image uploads.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Client | React 18, Vite 8, React Router 7, Axios, Quill 2 (`react-quill-new`), DOMPurify, Moment, Sass |
| Server | Node.js, Express 5, MySQL (`mysql2`), JWT (`jsonwebtoken`), `bcryptjs`, Multer, `cookie-parser`, CORS |
| Tooling | npm, Vite build, nodemon |

## Features

- Browse all blog posts or filter by category (`art`, `science`, `technology`, `cinema`, `design`, `food`)
- Read a single post with HTML sanitized by DOMPurify
- Register, log in, and log out (JWT stored in an `httpOnly` cookie; user profile cached in `localStorage`)
- Create, edit, and delete posts (authenticated users only)
- Rich-text editor (Quill 2) with image upload support
- Related posts sidebar based on the current post's category

## Project Structure

```text
blog_sql/
├── client/                     # Vite + React frontend
│   ├── public/
│   │   └── upload/             # Uploaded post images (served at /upload/...)
│   ├── src/
│   │   ├── axios/axios.js      # Axios instance (VITE_API_URL or deployed API)
│   │   ├── components/         # Navbar, Menu, Footer
│   │   ├── context/            # AuthContext provider
│   │   ├── img/                # Logo and UI icon assets
│   │   ├── pages/              # Home, Single, Write, Login, Register
│   │   ├── App.jsx             # Route definitions (createBrowserRouter)
│   │   ├── index.jsx           # React entry point
│   │   └── style.scss          # Global styles
│   ├── .env.example
│   ├── index.html              # Vite HTML entry
│   ├── vite.config.js          # Vite config (build output: build/)
│   └── package.json
├── server/                     # Express + MySQL API
│   ├── controllers/            # auth.js, post.js, user.js
│   ├── routes/                 # auth.js, posts.js, users.js
│   ├── .env.example
│   ├── db.js                   # MySQL connection
│   ├── index.js                # Express app, upload endpoint, server bootstrap
│   └── package.json
├── .gitignore
├── LICENSE
└── README.md
```

## Prerequisites

- **Node.js `^20.19.0 || >=22.12.0`** (required by Vite 8) and npm
- **MySQL** server (local or hosted)

## Getting Started

### 1. Set up the database

Create a MySQL database and the `users` and `posts` tables:

```sql
CREATE DATABASE IF NOT EXISTS blog;
USE blog;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  img VARCHAR(255) DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  `desc` LONGTEXT,
  img VARCHAR(255) DEFAULT NULL,
  cat VARCHAR(50) DEFAULT NULL,
  date DATETIME DEFAULT CURRENT_TIMESTAMP,
  uid INT NOT NULL,
  CONSTRAINT fk_posts_user FOREIGN KEY (uid) REFERENCES users(id) ON DELETE CASCADE
);
```

### 2. Configure and run the server

```bash
cd server
npm install
copy .env.example .env   # Windows (use: cp .env.example .env on macOS/Linux)
```

Fill in `.env` with your MySQL credentials:

```env
DB_USERS=root
DB_HOST=localhost
DB_PASSWORD=your_password
DB_DATABASE=blog
```

Start the API server:

```bash
npm start
```

The backend runs at **http://localhost:8800** (`server/index.js` listens on port `8800`).

### 3. Configure and run the client

```bash
cd client
npm install
```

By default, API requests go to the deployed backend at `https://blog-sql-backend.onrender.com/api/`. To point the client at your local server, create `client/.env` from `.env.example`:

```env
VITE_API_URL=http://localhost:8800/api/
```

Start the Vite dev server:

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

## Available Scripts

### Client (`client/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm start` | Alias for `npm run dev` |
| `npm run build` | Build the production bundle into `client/build/` |
| `npm run preview` | Preview the production build locally |

### Server (`server/`)

| Command | Description |
| --- | --- |
| `npm start` | Start the API with nodemon (`nodemon index.js`) |

## Environment Variables

### Server (`server/.env`)

| Variable | Description |
| --- | --- |
| `DB_USERS` | MySQL username |
| `DB_HOST` | MySQL host |
| `DB_PASSWORD` | MySQL password |
| `DB_DATABASE` | MySQL database name |

### Client (`client/.env`)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend API. Defaults to `https://blog-sql-backend.onrender.com/api/` |

> Client-side variables must be prefixed with `VITE_` to be exposed to the app.

## API Reference

Base URL: `http://localhost:8800/api` (or your deployed backend URL)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Register a new user. Body: `{ username, email, password }` |
| `POST` | `/auth/login` | No | Log in. Body: `{ username, password }`. Sets the `access_token` cookie and returns the user |
| `POST` | `/auth/logout` | No | Clear the `access_token` cookie |
| `GET` | `/posts` | No | Get all posts, or filter with `?cat=<category>` |
| `GET` | `/posts/:id` | No | Get a single post |
| `POST` | `/posts` | Yes | Create a post. Body: `{ title, desc, img, cat, date }` |
| `PUT` | `/posts/:id` | Yes | Update a post you own. Body: `{ title, desc, img, cat }` |
| `DELETE` | `/posts/:id` | Yes | Delete a post you own |
| `POST` | `/upload` | No | Upload an image (`multipart/form-data`, field name `file`). Returns the stored filename |

- Authenticated post routes read the JWT from the `access_token` cookie.
- Uploaded images are saved to `client/public/upload/` (resolved relative to the `server/` working directory) and served by the client at `/upload/<filename>`.
- `/api/users` is a placeholder router with no endpoints yet.

## Deployment Notes

- **Client:** build with `npm run build` and publish the `client/build` directory. The Vite config keeps `build` as the output directory to match the previous Create React App deploy setup.
- **Server:** run `npm start` (or `node index.js`) with the `DB_*` environment variables configured, and ensure `client/public/upload` exists/writable if uploads are enabled.
- **Security:** replace the hardcoded JWT secret (`"jwtkey"` in `server/controllers/auth.js` and `server/controllers/post.js`) with an environment variable before production use.

## Security

Dependencies are kept up to date, and `npm audit` reports **0 vulnerabilities** for both `client/` and `server/`. The client was migrated from the unmaintained Create React App (`react-scripts`) toolchain to Vite.

## License

This project is licensed under the [MIT License](LICENSE).
