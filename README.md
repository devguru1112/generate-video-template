# Video Template Generating System

This project is a complete video template generating system that allows users to upload videos, extract their properties, and create new videos based on templates. It includes both the **frontend** for user interaction and the **backend** for video processing.

## Features

### Frontend

1. **Step 1: Upload Video to Extract Properties**
   - Upload a video file.
   - Specify intro and outro durations.
   - View the video’s extracted properties like resolution, duration, codec, frame rate, bit rate, etc.

2. **Step 2: Generate Video Based on Template**
   - Upload a second video and generate a new one using the template extracted in Step 1.
   - Download the generated video.

### Backend

1. **Video Processing**
   - Extract properties from the uploaded video.
   - Generate a new video based on the uploaded video and template data.

## Architecture

- **Frontend**: Built with HTML, CSS, and JavaScript. It allows users to interact with the system by uploading videos and viewing the results.
- **Backend**: The backend is responsible for processing videos. It uses libraries like `fluent-ffmpeg` for video handling, `multer` for file uploads, and `express` for routing.

## Installation

### Prerequisites

- Node.js (v14 or higher)
- NPM (Node Package Manager)

### Frontend Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/devguru1112/generate-video-template.git
   cd video-template-generating-system
   ```
2. Navigate to the frontend directory and open index.html in your browser.

### Backend Setup
1. Navigate to the backend folder:

    ``` bash
    cd backend
    ```
2. Install dependencies:

    ```bash
    npm install
    ```
3. Start the backend server:

    ``` bash
    npm run dev
    ```
    This will run the server using ts-node (ensure you have the TypeScript environment set up).

### Connecting Frontend to Backend
Make sure both the frontend and backend are running:

    - Frontend: Open in a browser (via index.html or local server).

    - Backend: The backend should be running on http://localhost:3000.

The frontend will communicate with the backend to upload video files, extract their properties, and generate new videos based on templates.

## File Structure
### Frontend
```
/frontend
  ├── index.html       # Main HTML structure
  ├── style.css        # CSS for frontend styling
  └── script.js        # JavaScript for handling video uploads and API interactions
```
### Backend
```
/backend
  ├── index.ts         # Main entry point for the backend server
  ├── package.json     # Backend dependencies and scripts
  ├── package-lock.json
  ├── tsconfig.json    # TypeScript configuration for the backend
  └── src/             # Source files for backend logic
```
## Backend API Endpoints
1. **POST /upload:**

    - Upload a video and extract properties like resolution, duration, codec, frame rate, etc.

    **Request:**
    - video: (file) The video file to upload.

    - introDuration: (number) The intro duration for the new video.

    - outroDuration: (number) The outro duration for the new video.

    **Response:**

    - template: The extracted properties of the video (resolution, codec, frame rate, etc.).

2. **POST /generate:**

    - Upload a video and generate a new one based on the template data extracted previously.

    **Request:**

    - video: (file) The video file to generate.

    - template: (object) The template data (extracted from Step 1).

    **Response:**

    - downloadUrl: The URL to download the generated video.

## Technologies Used
### Frontend:
- **HTML:** For the structure of the page.

- **CSS:** For styling the frontend (responsive design included).

- **JavaScript:** For handling file uploads, making API calls to the backend, and processing video data.

### Backend:
- **Node.js:** For running the backend server.

- **Express:** Web framework to handle routing.

- **Fluent-FFmpeg:** For video processing (e.g., extracting properties and generating new videos).

- **Multer:** For handling file uploads.

- **TypeScript:** For writing strongly-typed JavaScript.


## Contributing
**1.** Fork the repository.

**2.** Create a new feature branch.

**3.** Commit your changes and push them to your fork.

**4.** Create a pull request to the main repository.

## License
This project is licensed under the MIT License.