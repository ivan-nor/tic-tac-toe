install:
	npm install

build:
	npm run build

dev:
	npm run start:dev

start:
	npm run start

lint:
	npm run lint

test:
	npm run test
	npm run test:e2e

coverage:
	npm run test:cov
	@echo "HTML: $$(pwd)/coverage/lcov-report/index.html"

check:
	npx eslint "{src,test}/**/*.ts"
	npx tsc --noEmit
	npm run test
	npm run test:e2e

clean:
	rm -rf dist coverage

.PHONY: install build dev start lint test check clean coverage
