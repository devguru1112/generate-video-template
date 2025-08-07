let templateData = {};
document
  .getElementById("video-form")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const videoFiles = document.getElementById("sample-video");
    const introDuration = parseFloat(document.getElementById("intro-duration").value);
    const outroDuration = parseFloat(document.getElementById("outro-duration").value);
    
    if (introDuration <= 0 || outroDuration <= 0) {
      alert("Please input intro and outro duration.");
      return; // Stop the form submission if intro or outro duration is not set
    } 
    
    if (!videoFiles.files.length) {
      alert("Please select a video file to upload.");
      return; // Stop the form submission if no file is selected
    }

    const file = videoFiles.files[0];
    
    // Validate file type (only allow .mp4 files)
    if (!file.type.startsWith("video/")) {
      alert("Please select a valid video file.");
      return;
    }

    const maxFileSize = 100 * 1024 * 1024; // 100 MB
    if (file.size > maxFileSize) {
      alert("File is too large. Please select a file smaller than 100MB.");
      return;
    }

    const formData = new FormData();
    formData.append("video", videoFiles.files[0]);
    formData.append("introDuration", introDuration);
    formData.append("outroDuration", outroDuration);

    console.log(formData);
    try {
      const response = await fetch("http://localhost:3000/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const result = await response.json();
      if (result.template) {
        templateData = result.template;
        document.getElementById("videoProperties").innerHTML = `
          <h2>Generated Template</h2>
          <p>Resolution: ${result.template.resolution}</p>
          <p>Duration: ${result.template.duration} seconds</p>
          <p>Codec: ${result.template.codec}</p>
          <p>Frame Rate: ${result.template.frameRate}</p>
          <p>Bit Rate: ${result.template.bitrate}</p>
          <p>File Size: ${result.template.fileSize}</p>
          <p>Format: ${result.template.format}</p>
          <p>Audio Codec: ${result.template.audioCodec}</p>
          <p>Audio Channels: ${result.template.audioChannels}</p>
          <p>Audio SampleRate: ${result.template.audioSampleRate}</p>
        `;
      }
    } catch (error) {
      console.error("Error during upload:", error);
      document.getElementById("videoProperties").innerText =
        "Failed to generate template";
    }
  });


document.getElementById('generate-form').addEventListener('submit', async function (e) {
  e.preventDefault();

  const videoFiles = document.getElementById('generate-file');

  if (!videoFiles.files.length) {
    alert('Please select a video file to generate.');
    return;
  }
  if (!templateData) {
    alert('Please Template Data to generate.');
    return;
  }
  const formData = new FormData();
  formData.append('video', videoFiles.files[0]);
  formData.append('template', JSON.stringify(templateData));

  try {
    const response = await fetch('http://localhost:3000/generate', {
      method: 'POST',
      body: formData
    });

    const result = await response.json();

    if (result.downloadUrl) {
      document.getElementById('generatedVideo').innerHTML = `
        <h2>Generated Video</h2>
        <p><a href="${result.downloadUrl}" download> Download the generated video</a></p>
      `;
    }
  } catch (error) {
    console.error("Error during video generation", error);
    document.getElementById('generatedVideo').innerText = 'Failed to generate video';
  }
});