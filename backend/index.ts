import express from "express";
import multer from "multer";
import path from "path";
import cors from "cors";
import ffmpeg from "fluent-ffmpeg";
import {
  TemplateInterface,
  Frame,
  FfprobeDataWithFrames,
} from "./types/index";

const app = express();
const port = 3000;

app.use(cors());

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

app.use(express.static("uploads"));

app.post("/upload", upload.single("video"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send("No video file uploaded");
    }

    const videoPath = path.join(__dirname, "uploads", req.file.filename);

    ffmpeg.ffprobe(
      videoPath,
      ["-show_frames"],
      function (err, metadata: FfprobeDataWithFrames) {
        if (err) {
          return res
            .status(500)
            .json({ message: "Error extracting video metadata", error: err });
        }

        const duration = metadata.format.duration || 0;
        const introDuration = req.body.introDuration; // first introDuration seconds is for intro
        const outroDuration = req.body.outroDuration; // last outroDuration seconds is for outro

        const fileName = req.file?.filename;
        // Extract intro (first 10 seconds) and outro (last 10 seconds)
        const introPath = path.join(__dirname, "uploads", `intro-${fileName}`);
        const outroPath = path.join(__dirname, "uploads", `outro-${fileName}`);

        // Extract intro (first 10 seconds)
        ffmpeg(videoPath)
          .output(introPath)
          .inputOptions([`-t ${introDuration}`]) // Duration of intro
          .on("end", function () {
            console.log("Intro extraction finished");
          })
          .on("error", function (err) {
            console.log("Error during intro extraction: " + err.message);
          })
          .run();

        // Extract outro (last 10 seconds)
        ffmpeg(videoPath)
          .output(outroPath)
          .inputOptions([
            `-ss ${duration - outroDuration}`,
            `-t ${outroDuration}`,
          ]) // Start from the end
          .on("end", function () {
            console.log("Outro extraction finished");
          })
          .on("error", function (err) {
            console.log("Error during outro extraction: " + err.message);
          })
          .run();

        const template: TemplateInterface = {
          resolution: `${metadata.streams[0].width}x${metadata.streams[0].height}`,
          duration: metadata.format.duration,
          codec: metadata.streams[0].codec_name || "N/A",
          frameRate: metadata.streams[0].r_frame_rate || "N/A",
          bitrate: metadata.format.bit_rate?.toString() || "N/A",
          fileSize: metadata.format.size?.toString() || "N/A",
          format: metadata.format.format_name || "N/A",
          audioCodec:
            metadata.streams.find((stream) => stream.codec_type === "audio")
              ?.codec_name || "N/A",
          audioChannels:
            metadata.streams.find((stream) => stream.codec_type === "audio")
              ?.channels || 0,
          audioSampleRate:
            metadata.streams.find((stream) => stream.codec_type === "audio")
              ?.sample_rate || 0,
          introPath: introPath,
          outroPath: outroPath,
        };
        // Check if `frames` exist before trying to filter keyframes
        if (metadata.frames && Array.isArray(metadata.frames)) {
          const keyframes = metadata.frames.filter(
            (frame: Frame) => frame.key_frame === 1
          ); // Keyframes have key_frame = 1

          // Add keyframe data to the template if keyframes are found
          if (keyframes.length > 0) {
            template.keyframes = keyframes.map((frame: Frame) => ({
              time: frame.best_effort_timestamp, // Timestamp of the keyframe
              frame: frame.pkt_pts, // Frame number or timestamp
            }));
          }
        } else {
          console.log("No frame data available for this video.");
        }
        // Send response with paths to intro and outro
        res.json({
          message: "Video uploaded and intro/outro extracted successfully",
          template,
        });
      }
    );

    // Extract video structure (e.g., resolution, duration, etc.)
  } catch (error) {
    console.error("Error during video processing:", error);
    res.status(500).json({ message: "Internal Server Error", error });
  }
});

app.post("/generate", upload.single("video"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send("No video file uploaded.");
    }

    const template = JSON.parse(req.body.template);

    if (!template) {
      return res.status(400).send("Template is required for video generation");
    }

    const fileName = req.file.filename;
    const videoPath = path.join(__dirname, "uploads", fileName);

    const outputFileName = `generated-${Date.now()}.mp4`;

    const outputVideoPath = path.join(__dirname, "uploads", outputFileName);

    const inputs: string[] = [];

    // Add intro video if it exists in the template
    if (template.introPath) {
      inputs.push(template.introPath);
    }

    inputs.push(videoPath);

    if (template.outroPath) {
      inputs.push(template.outroPath);
    }

    const resolution = template.resolution;

    if (!resolution || !/^\d+x\d+$/.test(resolution)) {
      return res.status(400).send("Invalid resolution format");
    }

    const inputFilesList = inputs.map((inputPath) => `file '${inputPath}'`).join("\n");

    const fileListPath = path.join(__dirname, "uploads", "input_files.txt");
    const fs = require("fs");

    // Create a text file that contains all the input video paths
    fs.writeFileSync(fileListPath, inputFilesList, "utf-8");

    ffmpeg()
      .input(fileListPath) // Main content video
      .inputOptions(["-f concat", "-safe 0"]) // Add intro and outro videos if needed
      .output(outputVideoPath) // Output the final video
      .videoCodec("libx264") // Use H.264 codec
      .size(resolution) // Set the resolution based on the template
      .fps(parseInt(template.frameRate)) // Set the frame rate based on the template
      .audioCodec(template.audioCodec) // Set the audio codec based on the template
      .audioChannels(template.audioChannels) // Set the number of audio channels based on the template
      .audioFrequency(template.audioSampleRate) // Set the audio sample rate based on the template
      .on("end", function () {
        console.log("Video processing finished");
        res.json({
          message: "Video generated successfully",
          downloadUrl: outputVideoPath,
        });
      })
      .on("error", function (err) {
        console.log("Error: " + err.message);
        res.status(500).json({ message: "Error processing video", error: err });
      })
      .run();

  } catch (error) {
    console.error("Error during video processing:", error);
    res.status(500).json({ message: "Error processing video", error });
  }
});
// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
