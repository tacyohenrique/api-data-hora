# Node.js backend — Date and time

[Português](README.md) · **English**

A small Node.js and Express backend.

## Endpoints

### 1. `GET /`

Returns the current date and time in Recife.

```json
{
  "mensagem": "Data e hora atuais",
  "dataHora": "terça-feira, 28 de julho de 2026 às 13:30:00",
  "iso": "2026-07-28T16:30:00.000Z",
  "fusoHorario": "America/Recife",
  "versao": "1.0.0",
  "pod": "api-data-hora-exemplo"
}
```

### 2. `GET /health`

Returns the application health check.

```json
{
  "status": "OK"
}
```

## Requirements

Node.js 18 or later and npm, or Docker.

## Run locally

From the project directory:

```bash
npm install
npm start
```

Open `http://localhost:3000`.

To change the port, set `PORT` to a number from 1 to 65535. Example in Bash: `PORT=3100 npm start`. If the port is invalid or already in use, the server reports the error and exits.

### Tests

```bash
npm test
```

## Docker

Build the image:

```bash
docker build -t api-data-hora .
```

Start the container:

```bash
docker run -d -p 3000:3000 --name api-data-hora api-data-hora
```

## CI/CD and GHCR

- `.github/workflows/ci.yml` runs `npm ci`, all tests and a Docker build on pull requests and pushes to main.
- `.github/workflows/publish-image.yml` runs on SemVer tags matching `vX.Y.Z`. It publishes to GitHub Container Registry only after tests pass.

### Publish a release

After pushing the workflow and code to main, tag the target commit and push the tag:

```bash
git tag -a v1.0.0 -m "Versão 1.0.0"
git push origin v1.0.0
```

Image location:

```text
ghcr.io/<proprietario>/<repositorio>:1.0.0
ghcr.io/<proprietario>/<repositorio>:1.0
ghcr.io/<proprietario>/<repositorio>:latest
```

GitHub Actions supplies `GITHUB_TOKEN` for publication.

### Run the published image

```bash
docker pull ghcr.io/<proprietario>/<repositorio>:1.0.0
docker run --rm -p 3000:3000 ghcr.io/<proprietario>/<repositorio>:1.0.0
```

Visit `http://localhost:3000/health`.

## Kubernetes lab

The root response includes `versao` and `pod` (hostname) alongside the date and time zone. Manifests in `k8s/` define two replicas, readiness and liveness checks at `/health` and a ClusterIP service on port 80 forwarding to 3000.

### Lab image

```bash
docker build -t api-data-hora:1.0.0 .
docker run --rm -p 3000:3000 api-data-hora:1.0.0
```

Stop the test with Ctrl+C. Authenticate Docker to GHCR using a credential with `write:packages` for `tacyohenrique`:

```bash
docker tag api-data-hora:1.0.0 ghcr.io/tacyohenrique/api-data-hora:1.0.0
docker push ghcr.io/tacyohenrique/api-data-hora:1.0.0
```

Make the package public after publishing if the cluster has no registry credentials. Older recordings in `entregas/` refer to the former account `Thz081`. The images are now under `ghcr.io/tacyohenrique`.

### Deployment and service

```bash
kubectl get nodes
kubectl apply -f k8s/deployment.yaml
kubectl rollout status deployment/api-data-hora --timeout=120s
kubectl get pods
kubectl apply -f k8s/service.yaml
kubectl get services
kubectl port-forward service/api-data-hora-service 8080:80
```

While port forwarding is active, visit http://localhost:8080 and http://localhost:8080/health. Port forwarding selects a single pod, so reloading does not demonstrate load balancing.

### Horizontal scaling

```bash
kubectl scale deployment api-data-hora --replicas=4
kubectl rollout status deployment/api-data-hora --timeout=120s
kubectl get pods
kubectl scale deployment api-data-hora --replicas=2
kubectl rollout status deployment/api-data-hora --timeout=120s
kubectl get pods
```

Scaling leaves the YAML unchanged at two replicas.

## Verify Recife time

Run `npm ci` and `npm test -- --runInBand` at the root. On Linux repeat with `TZ=UTC npm test -- --runInBand`. The API keeps the ISO timestamp in UTC and displays dates in `America/Recife`. At 01:30 UTC on January 2, 2026, Recife time is still 22:30 on January 1.

[Public Trello board](https://trello.com/b/GJ2IFcZ9)
