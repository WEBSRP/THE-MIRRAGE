# MIRRAGE

![React 19](https://img.shields.io/badge/React-19-087EA4) ![FastAPI](https://img.shields.io/badge/API-FastAPI-009688) ![PostgreSQL](https://img.shields.io/badge/database-PostgreSQL-4169E1) ![k3s](https://img.shields.io/badge/Kubernetes-k3s-FFC61C) [![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

MIRRAGE is a session-based CTF and honeypot platform. Players sign in by email, connect to a private environment over OpenVPN, and submit three flags. Operators use the environment to observe activity and analyze telemetry. The player portal is at [www.themirrage.me](https://www.themirrage.me).

## Playing a session

1. Sign in with an email verification code and open **Sessions**.
2. Request an environment. Wait for **Ready** before downloading the VPN profile. The backend enforces session readiness and the download allowance.
3. Connect with OpenVPN and use the target address shown for **this session**. A newly created pod can have a different IP from an earlier one.
4. Submit flags through the portal. End the session when finished so its network access and resources can be reclaimed.

VPN profiles expire 24 hours after issuance. If OpenVPN reports an expired client certificate, sign in and download a fresh profile from a ready session. See [VPN profile expiry](docs/vpn-profile-expiry.md) for operator checks.

## How a session reaches the player

| Component | Responsibility |
| --- | --- |
| React / Vite on Vercel | Serves the portal, handles email verification screens, and displays session and VPN status. |
| Cloudflare Tunnel and Nginx on EC2 | Route HTTPS API requests to the FastAPI service. |
| FastAPI and PostgreSQL on RDS | Store account and session state, validate submissions, and enforce download limits. |
| k3s | Runs a challenge container and a decoy in each player pod. The controller provisions the pod and its owner-specific network policy. |
| OpenVPN and the gateway guard | Bind the authenticated VPN address to the assigned pod for the lifetime of the lease. |
| Cleanup worker | Reconciles sessions, pods, access policies, and gateway bindings after expiration or interruption. |

The browser talks to the public API. Challenge traffic travels over the VPN. A healthy API response confirms only part of this path. A release playtest should also cover email delivery, pod readiness, VPN download, target access, flag verification, and session teardown. See [architecture](docs/architecture.md) and [player isolation](docs/player-isolation.md).

## Run the platform locally

Use Python 3.13 and Node.js 22. Run the backend commands from the repository root. The mock Kubernetes and VPN modes let you develop the portal and API without building private session images or connecting to EC2.

~~~bash
python3.13 -m venv backend/.venv
source backend/.venv/bin/activate
python -m pip install -r backend/requirements.txt
cp -n backend/.env.example backend/.env
~~~

Set independent random values for `SECRET_KEY` and `OTP_HMAC_SECRET` in your local `backend/.env`. Generate each value with `python -c 'import secrets; print(secrets.token_hex(32))'`. Keep the development SQLite URL and set `K8S_MODE=mock` and `VPN_MODE=mock`. To exercise email delivery, configure a supported provider as described in [email readiness](docs/email-readiness.md).

For a new development database:

~~~bash
python -m backend.scripts.migrate upgrade
python -m backend.scripts.migrate status
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
~~~

In a second terminal:

~~~bash
cd frontend
npm ci
npm run dev
~~~

Open [the local portal](http://localhost:4174). Vite proxies API requests to port 8000. The backend exposes [interactive API documentation](http://127.0.0.1:8000/api/v1/docs). An existing unversioned database requires the adoption checks in the [migration guide](docs/database-migrations.md).

## Source and private build inputs

| Path | Contents |
| --- | --- |
| `frontend/` | Portal, browser tests, and Vercel configuration |
| `backend/` | API, session controller, workers, database migrations, and tests |
| `containers/` | Session image assets and Compose configuration |
| `ctf-design-local/` | Standalone challenge development environment |
| `infrastructure/` | Kubernetes policies, VPN gateway helpers, reverse proxy, and service units |
| `docs/` | Deployment, recovery, and verification guides |

A clean Git checkout supports platform development in mock mode. For real sessions, supply approved prebuilt images through `CTF_CONTAINER_IMAGE` and `MIRAGE_CONTAINER_IMAGE`, or provision private recipes on the build host. The session Compose build expects `containers/ctf/Dockerfile` and `containers/mirage/Dockerfile`. The standalone build expects `ctf-design-local/Dockerfile`. These three paths are intentionally ignored. The platform API has its own tracked `backend/Dockerfile`.

Keep production flag values, signing secrets, private keys, and VPN profiles outside Git. Production requires a private flag file supplied at runtime. Repository examples are for development. Removing a recipe from the current tree does not erase earlier commits, published images, or copies in existing clones. See [shared flag configuration](docs/shared-flags.md) and [security operations](docs/security.md).

## Verify changes

~~~bash
# From the repository root with the backend virtual environment active
python -m pytest backend/tests backend/tests_unit -q

# From frontend/
npm run lint
npm run build
npm run test:visuals
npx playwright install chromium
npm run test:auth
~~~

The browser tests intercept API requests and exercise the OTP and VPN screens. Use the PostgreSQL test harness for database-specific behavior and a real player session for deployment acceptance. A frontend build alone cannot verify the deployed gateway or email provider.

## Production operations

| Task | Runbook |
| --- | --- |
| Deploy the frontend and EC2 services | [Deployment](docs/deployment.md) |
| Prepare a database change or restore service | [Database migrations](docs/database-migrations.md) · [Live OTP recovery](docs/live-otp-recovery.md) |
| Investigate email delivery, verification failures, or throttling | [Provider health](docs/email-readiness.md) · [OTP consistency](docs/otp-atomicity.md) · [Abuse controls](docs/otp-abuse-controls.md) |
| Investigate expired profiles, revoked access, or orphaned sessions | [VPN expiry](docs/vpn-profile-expiry.md) · [Revocation](docs/vpn-revocation.md) · [Resource cleanup](docs/orphan-cleanup.md) |

On EC2, these read-only checks distinguish backend health from player infrastructure health:

~~~bash
systemctl is-active mirrage-backend nginx cloudflared openvpn-server@server k3s
curl -fsS http://127.0.0.1:8000/api/v1/health/
sudo k3s kubectl get pods -n mirrage-sessions
~~~

The backend runs from its deployed release directory. Updating a Git checkout alone does not replace that release or the session images. Record the backend revision and image identifiers when testing a release.

## License

MIRRAGE is distributed under the [MIT License](LICENSE).
