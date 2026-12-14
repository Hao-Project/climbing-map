# One entry point for the build. See DESIGN.md.

VENV := .venv
PY := $(VENV)/bin/python

.PHONY: data check geo web

# Check data/areas.yaml and data/ranking.yaml, then write build/ranked-areas.json and dist/ranked-areas.html.
data: $(VENV)/.installed
	$(PY) scripts/build_data.py

# `make data`, then check that the notes in methodology/ still match the data. This is what CI runs.
check: data
	$(PY) scripts/check_methodology.py

# Download the pinned geodata and libraries (cached in build/geo/cache/) and write build/geo/ and build/lib/.
geo:
	python3 scripts/geo.py

# Build the web page in dist/web/; open dist/web/index.html in a browser.
web: geo data
	python3 scripts/build_web.py

# A project-local Python environment, made on first use and again when requirements.txt changes.
$(VENV)/.installed: requirements.txt
	python3 -m venv $(VENV)
	$(PY) -m pip install --quiet --disable-pip-version-check -r requirements.txt
	touch $@
