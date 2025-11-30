# seng513-202501-group-15



## Getting started

First to run our app you are going to need to have docker desktop or docker installed on your machine 

Then to run the app on your machine using docker use the following command: 

docker compose --build

And TADA! Once that is done you will have a running container that has containers for our backend API, backend MYSQL database, and front end React JS website

To access the website type localhost on your browser which our website is being served on. (The reason there is no need to put in a port number is because we are hosting on default HTTP port 80)

## Trouble Shooting

For this program to work we need ports 80, 8081, and 3306 to be open on the computer you are running this on, if any of the containers crash check what ports are being used on your machine 

