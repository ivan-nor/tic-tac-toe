install:
	npm install

build:
	npm run build

dev:
	npm run dev

start:
	npm run preview

lint:
	npm run lint

test:
	npm run test:unit:run
	npm run test:e2e

coverage:
	npm run test:unit:coverage
	@echo "HTML: $$(pwd)/coverage/index.html"

check:
	npx eslint .
	npm run type-check
	npm run test:unit:run
	npm run test:e2e

clean:
	rm -rf dist coverage playwright-report test-results

.PHONY: install build dev start lint test check clean coverage
