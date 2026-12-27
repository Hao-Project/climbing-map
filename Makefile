# One entry point for the build. See DESIGN.md.

VENV := .venv
PY := $(VENV)/bin/python

.PHONY: data check geo basemap web grades

# Check data/areas.yaml and data/tiers.yaml, then write build/areas.json and dist/areas.html.
data: $(VENV)/.installed
	$(PY) scripts/build_data.py

# `make data`, then check that the notes in methodology/ still match the data. This is what CI runs.
check: data
	$(PY) scripts/check_methodology.py

# Download the pinned geodata and libraries (cached in build/geo/cache/) and write build/geo/ and build/lib/.
geo:
	python3 scripts/geo.py

# Prepare the terrain, neighbouring countries, water and highways again, in data/basemap/. Those files are committed, so this is
# only for changing what the base map shows (scripts/basemap.py).
basemap: geo $(VENV)/.basemap-installed
	$(PY) scripts/basemap.py

# Count the climbs of each grade again, from OpenBeta, into data/grades.json. That file is committed, so this is only
# for after an area is added or its pages change, or to bring the counts up to date (scripts/grades.py).
grades: $(VENV)/.installed
	$(PY) scripts/grades.py

# Build the web page in dist/web/; open dist/web/index.html in a browser.
web: geo data
	python3 scripts/build_web.py

# A project-local Python environment, made on first use and again when requirements.txt changes.
$(VENV)/.installed: requirements.txt
	python3 -m venv $(VENV)
	$(PY) -m pip install --quiet --disable-pip-version-check -r requirements.txt
	touch $@

$(VENV)/.basemap-installed: requirements-basemap.txt $(VENV)/.installed
	$(PY) -m pip install --quiet --disable-pip-version-check -r requirements-basemap.txt
	touch $@
