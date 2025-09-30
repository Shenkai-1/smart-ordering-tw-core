# Project: SmartOrdering.BackOffice

## Table of Contents

- [Introduction](#introduction)
- [Getting Started](#getting-started)
- [Preparing the Project](#preparing-the-project)
- [Running the Project](#running-the-project)
- [Development Notes](#development-notes)
  - [Folder Structure](#folder-structure)
  - [Development Workflow](#development-workflow)
  - [Testing](#testing)
  - [Code Style](#code-style)

## Introduction

This is a guide to the SmartOrdering.BackOffice project. This project is a web application that allows users to manage their orders and products. The project is built using ASP.NET Core and Razor Pages.

## Getting Started

To get started with the project, you will need to have the following installed:

- [.NET Core SDK v9.0.x](https://dotnet.microsoft.com/download)
- [Visual Studio] (https://visualstudio.microsoft.com/downloads/) or [Rider] (https://www.jetbrains.com/rider/)
- [SQL Server] (https://www.microsoft.com/en-us/sql-server/sql-server-downloads)
- [Node.js `v18` or `v20`] (https://nodejs.org/en/)
- [Yarn] (https://yarnpkg.com/getting-started/install)
- [Docker] (https://www.docker.com/products/docker-desktop)
- [ABP CLI](https://abp.io/cli) (Required for development only)      

## Preparing the Project

Before running the project, you will need to ensure that the following steps are completed:
        
- Make sure you have the required software installed.
- Check if ABP CLI is installed by running `abp --version` in the terminal. 

   If it is not installed, install it by running:
   ```terminal
   dotnet tool install -g Volo.Abp.Cli
   ```
- Check the Core API project is running at `https://localhost:7282` or update the `appsettings.json` file to point to the correct URL.
- If you don't have Core API project, make sure the remote API is running at `https://smartpos.tnsolution.vn` or update the `appsettings.json` file to point to the correct URL.
- If you run Development mode, you need check in `appsettings.Development.json` file to point to the correct URL.

## Running the Project

To run the project, follow these steps:

1. Clone the repository.
2. Open the project in Visual Studio or Rider.
3. Open the `appsettings.json` file and update the connection string to point to your SQL Server instance
4. Build the project.

   If Nugget packages are not restored, check setup NuGet packages: 

   Run `/SmartOrdering.BackOffice/nuget/setup-nuget.bat` or `/SmartOrdering.BackOffice/nuget/setup-nuget.sh`) to add the required NuGet sources.

5. Open `terminal` or `command prompt` and navigate to the project `SmartOrdering.HttpApi.Host` directory.
6. Run the following command to update the database schema:

   ```terminal
   abp install-libs
   ```
7. Run the project with profile: `SmartOrdering.BackOffice` or `SmartOrdering.BackOffice (Docker)`

   If you are using Docker, you will need to have Docker Desktop installed and running. The project will be built and run in a Docker container.

   If you are not using Docker, the project will be built and run locally.
8. Open a browser and navigate to `https://localhost:44306`.
9. Log in with the following credentials:
   - Username: `admin`
   - Password: `1q2w3E*`

## Development Notes

Please read this section before making any changes to the project.

### Folder Structure

The project is structured as follows:

- `Pages`: Contains the Razor Pages for the project.
- `wwwroot`: Contains the static files for the project.
- `Controllers`: Contains the controllers for the project.
- `Localization`: Contains the localization files for the project.
- `Menus`: Contains the menu configuration for the project.
- `ObjectMappings`: Contains the AutoMapper configuration for the project.
- `Services`: Contains the services for the project.
- `Themes`: Contains the theme configuration for the project.
- `Components`: Contains the components for the project.

### Development Workflow

When working on the project, follow these steps:

1. Create a new branch for your work.
2. Make your changes.
3. Test your changes locally.
4. Push your changes to the remote repository.
5. Create a pull request for your changes.
6. Review the pull request and make any necessary changes.
7. Merge the pull request into the main branch (if you have permission).
                                
### Testing

When testing the project, follow these guidelines:

[//]: # (- Test the browser console for any errors or warnings. **Fix any issues that are found**, including `warnings` and `errors`.)
1. Test the project functionality to ensure that all features work as expected.

   With `CRUD` operations, make sure that you can create, read, update, and delete records.
2. Test the project on Google Chrome, and make sure it works correctly. Check the console for any errors or warnings. 

   **Fix any issues that are found**, including `warnings` and `errors`.

3. Test the project on different browsers and devices. Make sure the project is responsive and works correctly on all devices.

### Code Style

When writing code for the project, follow these guidelines:

- Write clean, readable code.
- Use meaningful variable and function names.
- Use comments to explain complex code.
- Follow the project's coding standards and conventions.


