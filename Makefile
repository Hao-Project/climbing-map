# One entry point for the build. See DESIGN.md.

VENV := .venv
PY := $(VENV)/bin/python

.PHONY: data

# Check data/areas.yaml, data/ranking.yaml and data/visits.yaml, then write build/ranked-areas.json and dist/ranked-areas.html.
data: $(VENV)/.installed
	$(PY) scripts/build_data.py

# A project-local Python environment, made on first use and again when requirements.txt changes.
$(VENV)/.installed: requirements.txt
	python3 -m venv $(VENV)
	$(PY) -m pip install --quiet --disable-pip-version-check -r requirements.txt
	touch $@
