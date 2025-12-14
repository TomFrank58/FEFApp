# FEF Termine App

## Overview
The FEF Termine App is a web application designed to display events from the `ff_termine_week` database table. It features a responsive design that adapts to various screen sizes, including desktops, tablets, and mobile devices. The application utilizes infinite scrolling to enhance user experience by loading events dynamically as the user scrolls.

## Project Structure
```
fef-termine-app
├── public
│   ├── index.php          # Main entry point for the web application
│   ├── css
│   │   └── styles.css     # CSS styles for the application
│   ├── js
│   │   └── infinite-scroll.js # JavaScript for infinite scroll functionality
│   └── images
│       └── .gitkeep       # Keeps the images directory in version control
├── includes
│   ├── config.php         # Configuration settings for the application
│   ├── database.php       # Handles database connection and queries
│   └── functions.php      # Utility functions used throughout the application
├── api
│   └── get-termine.php    # API endpoint to fetch events from the database
├── .htaccess              # URL rewriting and server configurations
├── .gitignore             # Files and directories to be ignored by Git
└── README.md              # Documentation for the project
```

## Setup Instructions
1. **Clone the Repository**: 
   ```
   git clone <repository-url>
   cd fef-termine-app
   ```

2. **Install Dependencies**: 
   Ensure you have a web server (like Apache) and PHP installed. You may also need to set up a MySQL database.

3. **Configure Database**: 
   Edit the `includes/config.php` file to set your database connection parameters.

4. **Access the Application**: 
   Open your web browser and navigate to `http://localhost/fef-termine-app/public/index.php`.

## Usage
- The main page will display events sorted by date, with the ability to scroll infinitely to load more events.
- Each event includes details such as the title, location, start time, and available spots.
- Click on the event title or user name to view more details.

## Contributing
Contributions are welcome! Please submit a pull request or open an issue for any enhancements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.