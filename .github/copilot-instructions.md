# Copilot Instructions for studyMate

## Project Overview
- **studyMate** is a Node.js backend using Express, EJS views, and a SQL database (see `src/db/index.db.js`).
- The codebase is organized by feature: controllers, models, routes, middleware, and utilities.
- The `public/` directory contains CSS for EJS views in `views/`.

## Key Architectural Patterns
- **MVC Structure:**
  - Controllers: `src/controllers/` (e.g., `Auth.controllers.js`, `Post.controller.js`)
  - Models: `src/models/` (e.g., `User.model.js`, `Post.model.js`)
  - Routes: `src/routes/` (e.g., `Auth.routes.js`, `Post.routes.js`)
- **Middleware:**
  - Auth and upload logic in `src/middleware/`
- **Database:**
  - SQL database connection and logic in `src/db/index.db.js`
- **Views:**
  - EJS templates in `src/views/`

## Developer Workflows
- **Start server:**
  - Run from `src/`: `node index.js` or `node app.js`
- **No explicit build step** (pure Node.js/Express)
- **No test suite** detected; add tests in a `tests/` folder if needed

## Project-Specific Conventions
- Controllers are suffixed with `.controller.js` or `.controllers.js`
- Models are suffixed with `.model.js`
- Route files are suffixed with `.routes.js`
- Utility functions in `src/utils/`
- All user authentication logic is handled via middleware and controller separation
- EJS is used for all server-rendered views

## Integration Points
- **Cloudinary:** File uploads handled in `src/utils/UploadOnCloudinary.js`
- **Pagination:** Utility in `src/utils/pagination.js`
- **Async Handling:** Use `src/utils/asyncHandler.js` for wrapping async route handlers

## Examples
- To add a new resource:
  1. Create a model in `src/models/`
  2. Add controller logic in `src/controllers/`
  3. Register routes in `src/routes/`
  4. Add EJS view if needed in `src/views/`

## References
- Main entry: `src/index.js` and `src/app.js`
- Database: `src/db/index.db.js`
- Auth: `src/controllers/Auth.controllers.js`, `src/middleware/AuthUser.middleware.js`

---

For questions or unclear patterns, check the relevant controller/model/route or ask for clarification.
