# Resourcify — Student Resource Sharing System

This repository contains the Resourcify web application (previously "studyMate"). It's an Express + EJS Node.js app using SQLite (by default) for storage and Cloudinary for uploads.

Repository: https://github.com/Sachin3335/Resourcify-Student-Resource-Sharing-System-.git

Quick start

1. Install dependencies

   npm install

2. Configure environment

   Create a `.env` in the project root (examples in the repo). At minimum set:

   DB_SQLITE=1
   PORT=8088

3. Run

   cd src
   nodemon index.js

Notes

- The app expects a SQLite file `database.sqlite` in the project root by default when `DB_SQLITE=1`.
- Sensitive files like `.env` and `database.sqlite` should not be committed publicly. See `.gitignore`.

If you'd like, I can try to push this repo to GitHub for you — I will attempt to set the remote and push, but that requires your Git credentials or SSH agent to be set up on this machine.
