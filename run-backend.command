#!/bin/bash
# short cut to run the backend (AI did this)
cd "$(dirname "$0")/backend" || exit 1

if [ ! -x venv/bin/python ]; then
  echo "No venv found - creating one..."
  python3 -m venv venv
  venv/bin/pip install --upgrade pip
fi

venv/bin/pip install -q -r requirements.txt

echo "Starting backend (manage.py runserver) in $(pwd)"
venv/bin/python manage.py runserver
