# Saidi Power Company Limited

Express and Nunjucks site for the Saidi Khola Hydropower Project. Use Node.js 22, run `npm ci`, copy `.env.example` to `.env`, then run `npm start`. The default URL is http://localhost:3000. Run `npm run check` and `npm test` before publishing.

The first startup imports four site photos and a July 2024 construction update. Editors manage news, gallery, team and enquiries at `/naren`. The chairman profile uses the chairman’s biography. Replace the contact placeholders in `templates/contact.html` when confirmed. The embedded map shows the municipality.

## Production

1. In the hosting panel, create a Node.js 22 application for saidipower.com.np with startup file `src/server.js`. Use a dedicated directory directly under the account home, outside the public document root. Clone https://github.com/mpandu1548/saidi-power-website.git into that directory. Enable HTTPS.
2. Set `NODE_ENV=production`, a random `SESSION_SECRET` of at least 32 characters, `ADMIN_USERNAME` and a bcrypt `ADMIN_PASSWORD_HASH` in the application environment. There is no built-in login. Configure SMTP variables from `.env.example` for optional notifications. Enquiries are saved even with SMTP disabled.
3. Activate the CloudLinux Node environment and run `npm install --omit=dev --no-save`. Start the app and verify `/healthz`. Keep a single app process and back up the persistent SQLite database in `data/` and uploads in `media/` before changes. Sessions use process memory and expire on restart.
4. Authorize a dedicated SSH deployment key. Store GitHub Actions secrets `SERVER_HOST`, `SERVER_USER`, `SERVER_SSH_KEY`, `SERVER_KNOWN_HOSTS` (verified OpenSSH host key line) and optionally `SERVER_PORT`. Set repository variable `APP_ROOT` to the directory name and `NODE_MAJOR` to the Node version number. Confirm the account supports the activation path and restart command in `scripts/deploy.sh`.
5. Set repository variable `DEPLOY_ENABLED=true` and run the workflow on main. Pull requests only run tests. Main pushes deploy the tested revision after checks pass. The script keeps runtime data in place and attempts to restore the previous checkout if installation, restart or HTTPS checks fail. To revert a release permanently, revert its commit on main.
