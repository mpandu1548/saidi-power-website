# Saidi Power Company Limited

Express and Nunjucks site for the Saidi Khola Hydropower Project. Use Node.js 22, run `npm ci`, copy `.env.example` to `.env`, then run `npm start`. The default URL is http://localhost:3000. Run `npm run check` and `npm test` before publishing.

The initial database includes four report photographs and a July 2024 update. Schema version 2 imports four more photographs and six board and management roles from https://saidi-power.com/. The project specifications use the July 2024 report where the former website has placeholders or contradictory measurements. Editors manage news, gallery, team and enquiries at `/naren`. The chairman profile uses the chairman’s biography. Edit public contact details in `templates/includes/office.html`. The embedded map shows the municipality.

## Production

1. In the hosting panel, create a Node.js 22 application for saidipower.com.np with startup file `src/server.js`. Use the dedicated directory `~/saidi-power`, outside the public document root. Clone https://github.com/mpandu1548/saidi-power-website.git into that directory. Enable HTTPS.
2. Set `NODE_ENV=production`, a random `SESSION_SECRET` of at least 32 characters, `ADMIN_USERNAME` and a bcrypt `ADMIN_PASSWORD_HASH` in the application environment. There is no built-in login. Configure SMTP variables from `.env.example` for optional notifications. Enquiries are saved even with SMTP disabled.
3. Activate the CloudLinux Node environment and run `npm install --omit=dev --no-save`. Start the app and verify `/healthz`. Keep a single app process and back up the persistent SQLite database in `data/` and uploads in `media/` before changes. Sessions use process memory and expire on restart.
4. Install `scripts/deploy.sh` outside the checkout at `~/saidi-deploy.sh`. Authorize a dedicated SSH key with `restrict,command="bash /home1/baidehie/saidi-deploy.sh"`. It accepts only a full commit ID equal to the current main branch tip. Reinstall this script after reviewing any changes to deployment logic.
5. Set GitHub Actions secrets `SERVER_HOST`, `SERVER_USER`, `SERVER_SSH_KEY`, `SERVER_KNOWN_HOSTS` and optionally `SERVER_PORT`. Enable the repository variable `DEPLOY_ENABLED=true`. Pull requests only run tests. Main pushes deploy after the tests pass. The script checks the running revision directly at the origin and restores the previous checkout if installation, restart or verification fails. Public DNS and HTTPS require separate checks.
