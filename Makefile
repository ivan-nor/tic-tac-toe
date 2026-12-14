install:
	make -C tic-tac-toe-api install
	make -C tic-tac-toe-frontend install

build:
	make -C tic-tac-toe-api build
	make -C tic-tac-toe-frontend build

dev:
	$(MAKE) -C tic-tac-toe-api dev 2>&1 | sed -u 's/^/[api] /' & \
	$(MAKE) -C tic-tac-toe-frontend dev 2>&1 | sed -u 's/^/[web] /' ; \
	wait

start:
	make -C tic-tac-toe-api start
	make -C tic-tac-toe-frontend start

lint:
	make -C tic-tac-toe-api lint
	make -C tic-tac-toe-frontend lint

test:
	make -C tic-tac-toe-api test
	make -C tic-tac-toe-frontend test

check:
	make -C tic-tac-toe-api check
	make -C tic-tac-toe-frontend check

clean:
	make -C tic-tac-toe-api clean
	make -C tic-tac-toe-frontend clean

check-all: check lint test coverage

coverage:
	make -C tic-tac-toe-api coverage
	make -C tic-tac-toe-frontend coverage

docker:
	docker compose up --build

docker-stop:
	docker compose down

.PHONY: install build dev start lint test check clean check-all coverage docker docker-stop
