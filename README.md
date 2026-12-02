# Vanilla JS and FastAPI Pokédex web application

## Fully functional example project written in Javascript and Python showing how to create a web application using the PokéAPI

This project is an example showing how to create a custom REST API in Python using FastAPI. The code provided in this project show you how to do the following:

* Create a custom web server with FasAPI
* Create a simple REST API that serves Pokemon data from the PokéAPI
* Create a nice frontend with HTML, CSS and Javascript
* Make our frontend responsive using media queries
* How to handle multiple languages to make a multi-languages app
* How to use a template HTML page and fill it with different pokemon stats

<img src = "img/img1.webp" width = "480" height = "270">
<img src = "img/img2.webp" width = "480" height = "270">

You can find the live version of this app at the following url: https://transcendent-malabi-dfc70e.netlify.app

## How to use this project

1. You should have the UV package manager for Python installed on your machine: https://docs.astral.sh/uv
2. Clone this project
3. Install the Five/Live Server extension on VSCode
4. Inside the backend folder first run the following command: uv sync
4. Then run the command: uv run main.py
5. For the frontend, right click on index.html then click on run with Five/Live Server

## Important note

For the backend. Inside the main.py file, if allow_origins has a value of ["*"], you have to let the allow_credentials commented. Use allow_credentials only if you use a list of proper urls.

## Did you liked this project ?

If you have found this project useful for you and this project has helped you enhance your skills and your curiosity. Please consider making a small donation: https://paypal.me/VaihauArapari
