#!/bin/bash
# Double-click in Finder to start the Django dev server.
cd "$(dirname "$0")/backend" || exit 1

if [ ! -x venv/bin/python ]; then
  echo "No venv found - creating one..."
  python3 -m venv venv
  venv/bin/pip install --upgrade pip
  venv/bin/pip install -r requirements.txt
fi

echo "Starting backend (manage.py runserver) in $(pwd)"
venv/bin/python manage.py runserver
