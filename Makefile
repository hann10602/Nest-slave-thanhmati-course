.PHONY: help install start start-dev docker-run docker-stop seed

docker-rebuild:
	docker compose down
	sudo docker compose up -d --build --force-recreate

docker-run:
	docker compose up -d

docker-stop:
	docker compose down

install:
	npm install

start:
	npm run start

start-dev:
	npm run start:dev

seed:
	npm run seed

help:
	@echo "Targets:"
	@echo "  make install     - npm install"
	@echo "  make start       - run npm run start"
	@echo "  make start-dev   - run npm run start:dev"
	@echo "  make docker-run  - run docker compose up -d"
	@echo "  make docker-stop - run docker compose down"
	@echo "  make seed        - seed the database"