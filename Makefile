# Atalhos na raiz do repo. Uso: make help
.DEFAULT_GOAL := help

BASE_URL ?= http://localhost:5180
BASE_URL_PROD_LOCAL ?= http://localhost:8790

COMPOSE_DEV := docker compose $(if $(wildcard .docker/.env),--env-file .docker/.env,) -f .docker/docker-compose.dev.yaml
COMPOSE_PROD := docker compose -f compose.prod.yaml

.PHONY: help install dev test test-watch test-coverage lint format build preview deploy \
	health health-prod env-example docker-dev docker-prod docker-dev-down docker-prod-down ci

help: ## Lista alvos disponíveis
	@grep -E '^[a-zA-Z0-9_-]+:.*##' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*## "}; {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}'

install: ## npm install
	npm install

dev: ## Vite (porta 5180)
	npm run dev

test: ## Vitest (rápido, sem coverage)
	npm test

test-watch: ## Vitest em modo watch
	npm run test:watch

test-coverage: ## Vitest + coverage (mesmo gate do CI)
	npm run test:coverage

lint: ## eslint + prettier
	npm run lint

format: ## prettier --write
	npm run format

build: ## vite build (nitro → .output para Cloudflare)
	npm run build

preview: ## build + wrangler dev local (porta 8790)
	npm run preview

deploy: ## build + wrangler deploy (normalmente feito pelo GitHub Actions)
	npm run deploy

health: ## curl da página (BASE_URL)
	curl -sS -o /dev/null -w "%{http_code}\n" "$(BASE_URL)/"

health-prod: ## curl da página em 8790
	curl -sS -o /dev/null -w "%{http_code}\n" "$(BASE_URL_PROD_LOCAL)/"

env-example: ## Cria .docker/.env a partir do exemplo se ainda não existir
	cp -n .docker/.env.example .docker/.env && echo "Criado .docker/.env." || echo ".docker/.env já existe."

docker-dev: ## Compose dev (Vite 5180, hot reload)
	$(COMPOSE_DEV) up --build

docker-prod: ## Compose prod local (Wrangler 8790)
	$(COMPOSE_PROD) up --build

docker-dev-down: ## Para containers dev
	$(COMPOSE_DEV) down

docker-prod-down: ## Para containers prod local
	$(COMPOSE_PROD) down

ci: lint test-coverage build ## Sequência igual ao pipeline (sem deploy)
