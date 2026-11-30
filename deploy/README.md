# Deploy on the Oracle Cloud VM

The site runs as a Docker container on the Oracle Cloud VM of the mail app (`sam-ayo/mail`). Caddy of the mail app gives HTTPS and sends `www.samayo.me` to this container.

- `../Dockerfile`: builds the standalone Next.js server.
- `compose.yaml`: runs the container from `/opt/me` on the VM. It connects the container to the `mail_default` network with the name `me`.
- `../.github/workflows/deploy.yml`: builds the ARM image on GitHub, pushes it to `ghcr.io/sam-ayo/me-web`, and starts it on the VM.
- `deploy.sh`: builds the ARM image on this computer, sends it to the VM, and starts it. Use it only when GitHub Actions is not available.

## Deploy a change

Push to `main`. The Deploy workflow builds the image and starts it on the VM. To deploy again without a new commit, run the workflow by hand (Actions › Deploy › Run workflow).

The workflow needs these settings in the repository:

| Name | Kind | Value |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | secret | The Redis URL. The build and the site use it. |
| `UPSTASH_REDIS_REST_TOKEN` | secret | The Redis token. The build and the site use it. |
| `NEXT_PUBLIC_BASE_URL` | variable | `https://www.samayo.me` |
| `DEPLOY_HOST` | variable | The IP address of the VM. Without it, the workflow skips the deploy. |
| `DEPLOY_SSH_KEY` | secret | The private SSH key for the `ubuntu` user on the VM. |
| `DEPLOY_KNOWN_HOSTS` | secret | The `known_hosts` lines of the VM. |

The workflow writes the Redis tokens to `/opt/me/app.env` on the VM.

The `ghcr.io/sam-ayo/me-web` package is public. Thus the workflow stops when the image has a `.env` file, and after a deploy it deletes each image version except the one that runs. To roll back, run the workflow on an older commit.

## Deploy by hand

Run the script from the repository root on an ARM computer with Docker:

```sh
deploy/deploy.sh
```

The script reads `.env.production` for the build and writes the Redis tokens to `/opt/me/app.env` on the VM.

## The proxy

The site blocks for `www.samayo.me` and `samayo.me` are in `/opt/mail/Caddyfile` on the VM. The deploy workflow of the mail app replaces that file, so the same blocks must be in `deploy/Caddyfile` of the mail repository.

## DNS

In Netlify DNS, `samayo.me` and `www.samayo.me` must be A records with the IP address of the VM.

## Commands on the VM

```sh
cd /opt/me
docker compose ps              # state and health
docker compose logs -f web     # site logs
docker compose restart web     # restart the site
```
