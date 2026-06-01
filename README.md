# TalkChalk

This project is a technical demo of my full-stack knowledge. It is a work in progress project designed for rock climbers to:

- Create a profile using custom credentials or an authentication provider (Github, Google, etc.) and fill out an enrollment form full of climbing questions
- Log their outdoor rock climbs on their profile (publicly or privately visible) auto-filling the climb's information based on ~180,000 outdoor routes in North America.
- Match and meet other climbers with similar characteristics in their area (e.g. people that are the same experience level, climb in the same outdoor locations, go to the same indoor gyms, climb the same types of routes as them, etc.)
- Explore other climbers' recent public logs on the Explore page either by location (based on areas they actively climb or areas they expressed interest in), or by friending people.
- Comment and like posts that they encounter.
- Chat with other climbers privately


## Technical Description

This project has both the front-end and back-end directories for simplicity, even though they are deployed separately.

- The project's front-end is written in React and Typescript using Next.js, NextAuth, Zod, Tailwind, react-hook-form, Zustand, yarn, and babel. [Shadcn/ui](https://ui.shadcn.com/) components are also used as needed as a basis for the custom component library, along with [Lucide Icons](https://lucide.dev/icons/) throughout the project.
- The project's back-end is written in Python (and Redis) using FastAPI, pydantic, and uvicorn.
- The project's database is hosted using the free tier of Supabase (PostgreSQL), and is ACID compliant and normalized. Stored data includes user information, encrypted passwords, climbing routes, climbing locations, and junction tables to efficiently keep track of user-locations and user-routes.


## Technical Features

- User login/signup with NextAuth (OAuth) using JWT tokens encrypted with HS512 algorithm to keep track of user sessions and for backend endpoint security using mandatory authorization headers. User password stored with bcrypt and salt.
- Redirect functionality on all pages for non signed-in users or non-enrolled users based on custom NextAuth user session state.
- Background animation emulating a minimal climbing wall visual, randomly generated continuously using a custom algorithm.
- Responsive design on all pages using Tailwind, including navigation bar, form elements, list elements, and the background animation.
- Custom redis caching implemented to optimize retrieval of user routes, which is also updated when new data is inserted or deleted into the database.
- Dynamic form generator component in React, simplifying the creation of new forms and reducing duplication using configuration files. Field types include basic inputs (text fields, and checkboxes), etc.) as well as custom inputs (date pickers, dropdowns, file pickers, search fields, etc.). Extensible custom functionality (such as dependent fields and dynamic dropdowns) has also been implemented.
- Created custom REST APIs for interacting with PostgreSQL database, with automatic conversion of payloads using snake_case and camelCase (Typescript request -> Python, and Python response -> Typescript).
- Leveraged [open source GraphQL API](https://github.com/OpenBeta/openbeta-graphql) to enable users to search for climbing areas during user enrollment from an external database. 
- Leveraged external [ReverseGeoCode REST API](https://www.geoapify.com/) for processing the latitude/longitude of climbing areas during user enrollment.
- Profiled, analyzed and transformed [180,000 climbing routes](https://github.com/OpenBeta/climbing-data) using Pandas, then inserted the data into the database using a custom ETL pipeline.
- Climbing gym data was scraped from [MountainProject](https://www.mountainproject.com/gyms) using the [utils/typescript](utils/typescript) script and uploaded into the database to be used during user enrollment.


## Demo

This video demonstrates a user that has created an account but has not completed enrollment. They click on the Profile tab but are redirected to finish the enrollment form first.

<div style="display: flex; justify-content: center;">

<video src='https://github.com/cgstepp/talkchalk/assets/56003111/36cf554b-7b0f-4610-8c37-70a8e343521c' controls autoplay muted/>
</div>


## Getting Started

### Dependencies

This project is currently run on MacOS, and uses yarn, npm, brew (to install Redis) and python 3.11. All other dependencies should be installed for you.

### Installing

- Clone the repo
- Open two terminal windows, one in /frontend, one in /backend

#### Frontend

- Run:

```
yarn
```

- Run:

```
yarn dev
```

- The front-end will be deployed to localhost, on port 3000

#### Backend

- Ensure you have virtualenv installed:

```
python3 -m pip install --user virtualenv
```

- Create your virtualenv in the file "env":

```
python3 -m venv env
```

- Activate your virtualenv:

```
source env/bin/activate
```

- Install the required modules:

```
python3 -m pip install -r requirements.txt
```

- Run your uvicorn server:

```
uvicorn app.main:app --reload
```

- The backend will be deployed to localhost, on port 8000


#### Redis

- Open another terminal window temporarily. Install Redis on your machine
  
```
brew install redis
```

- Start the Redis service which launches the Redis server in the background.
  
```
brew services start redis
```

- The Redis cache will be deployed to localhost, on port 6379, and will run in the background until stopped (warning: it will also start automatically when your computer turns on, it must be manually stopped).


#### Shut down the servers/cache
- Frontend: Command + C in the terminal window its running in
- Backend: Command + C in the terminal window its running in
- Redis: In a new terminal window, run:

```brew services stop redis
```


## Help

Please raise an issue on this repo if you run into any issues! This is merely a demo project to showcase technical skills, and no functionality or service is guaranteed.

## Authors

Just me! [@cgstepp](https://github.com/cgstepp)

## Version History

- 0.6 (WIP)
  - Building the profile page to display user information
  - Reworking animation to use three.js
- 0.5
  - Implemented camelCase and snake_case conversion between typescript and python
  - Implemented JWT validation on necessary backend endpoints using authorization headers, NextAuth secret key, and a custom HS512 algorithm.
- 0.4
  - Display list of climbs a user has logged in the database
  - Redis cache implementation for user routes on the home page
  - Insert and Delete user routes on the home page
- 0.3
  - Uploaded routes from ETL pipeline into Supabase table
  - Functional Home page with routes search
  - Supabase database tables created and tested
  - Session management using NextAuth enhanced and tested
  - Bug fixes and optimizations
- 0.2
  - Various bug fixes and optimizations
  - Built Supabase enroll table to accept users inputs
  - Integrated GraphQL API for searching climbing areas
  - Integrated REST API for searching climbing gyms
  - Built home page where users upload their climbs to their profile
- 0.1
  - Initial Release
  - Landing Page design
  - Component library
  - Sign-in/Sign-up Page
  - Enroll Page
  - Responsive Design
  - Animation in Background


## Acknowledgments

- [awesome-readme](https://github.com/matiassingers/awesome-readme)
- [Shadcn/ui](https://ui.shadcn.com/)
- [OpenBeta](https://github.com/OpenBeta)
- [MountainProject](https://www.mountainproject.com/gyms)
- [Lucide Icons](https://lucide.dev/icons/)
