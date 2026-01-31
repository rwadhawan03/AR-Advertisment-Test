import { bootstrapCameraKit } from '@snap/camera-kit';

(async function () {
  const cameraKit = await bootstrapCameraKit({
    apiToken: 'eyJhbGciOiJIUzI1NiIsImtpZCI6IkNhbnZhc1MyU0hNQUNQcm9kIiwidHlwIjoiSldUIn0.eyJhdWQiOiJjYW52YXMtY2FudmFzYXBpIiwiaXNzIjoiY2FudmFzLXMyc3Rva2VuIiwibmJmIjoxNzMyMjk5NzE5LCJzdWIiOiI2MGMzOWExZS02YjU1LTQ5NzktODkwZi02YjRlYmJmMDMyZjJ-U1RBR0lOR34wYTQxOWRkYy1mZDhiLTQ1YzEtOWRkNC0xNDBjNzBiNjRhNzgifQ.X7daj-HIZiossiqK2AIPXNOYU3V7kH7dnWR_ueqIZYU',
  });

  const liveRenderTarget = document.getElementById('canvas') as HTMLCanvasElement;
  liveRenderTarget.style.transition = 'transform 0.3s ease-in-out'; // Smooth transition for zoom

  const session = await cameraKit.createSession({ liveRenderTarget });
  const mediaStream = await navigator.mediaDevices.getUserMedia({
    video: true,
  });

  await session.setSource(mediaStream);
  await session.play();

  const lens = await cameraKit.lensRepository.loadLens(
    '43309500875',
    '005e1b2f-d2e9-49e9-b5b5-ef81cd066448'
  );

  await session.applyLens(lens);

  // Add Zoom Controls
  const zoomControls = document.createElement('div');
  Object.assign(zoomControls.style, {
    position: 'absolute',
    top: '10px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: '10px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  });
  document.body.appendChild(zoomControls);

  // Create Zoom Slider
  const zoomSlider = document.createElement('input');
  zoomSlider.type = 'range';
  zoomSlider.min = '1';
  zoomSlider.max = '3'; // Adjust max zoom level
  zoomSlider.step = '0.1';
  zoomSlider.value = '1';
  zoomControls.appendChild(zoomSlider);

  // Create Zoom Reset Button
  const resetZoomButton = document.createElement('button');
  resetZoomButton.innerText = 'Reset Zoom';
  Object.assign(resetZoomButton.style, {
    padding: '5px 10px',
    border: 'none',
    backgroundColor: '#fff',
    color: '#000',
    cursor: 'pointer',
    borderRadius: '5px',
  });
  zoomControls.appendChild(resetZoomButton);

  // Handle Zoom Change
  zoomSlider.addEventListener('input', () => {
    const zoomLevel = parseFloat(zoomSlider.value);
    liveRenderTarget.style.transform = `scale(${zoomLevel})`;
  });

  // Reset Zoom
  resetZoomButton.addEventListener('click', () => {
    zoomSlider.value = '1';
    liveRenderTarget.style.transform = 'scale(1)';
  });

  // Add button to capture photo
  const captureButton = document.createElement('button');
  captureButton.innerText = 'Capture Photo';
  Object.assign(captureButton.style, {
    position: 'absolute',
    top: '10px',
    left: '10px',
    backgroundColor: '#fff',
    padding: '8px 12px',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
  });
  document.body.appendChild(captureButton);

  captureButton.addEventListener('click', () => {
    const canvas = document.createElement('canvas');
    const videoElement = liveRenderTarget as HTMLCanvasElement;
    canvas.width = videoElement.width;
    canvas.height = videoElement.height;
    const context = canvas.getContext('2d');
    if (context) {
      context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (blob) {
          const anchor = document.createElement('a');
          const url = URL.createObjectURL(blob);
          anchor.href = url;
          anchor.download = 'captured-image.png'; // Default filename
          anchor.click();
          URL.revokeObjectURL(url);
        }
      }, 'image/png');
    }
  });

  // Function to display live GPS coordinates
  const displayCoordinates = () => {
    const coordsDiv = document.createElement('div');
    Object.assign(coordsDiv.style, {
      position: 'absolute',
      bottom: '10px',
      right: '10px',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      color: 'white',
      padding: '12px',
      borderRadius: '8px',
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
    });
    coordsDiv.innerText = 'Fetching location...';
    document.body.appendChild(coordsDiv);

    if ('geolocation' in navigator) {
      navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const timestamp = new Date(position.timestamp).toLocaleTimeString();

          coordsDiv.innerHTML = `
            <strong>Live Location:</strong><br>
            Latitude: ${latitude.toFixed(6)}<br>
            Longitude: ${longitude.toFixed(6)}<br>
            <small>Updated: ${timestamp}</small>
          `;
        },
        (error) => {
          console.error('Error fetching location:', error);
          coordsDiv.innerHTML = `<strong>Error:</strong> Unable to fetch location. Please enable GPS.`;
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    } else {
      coordsDiv.innerHTML = '<strong>Error:</strong> Geolocation not supported by this browser.';
    }
  };

  // Display live coordinates
  displayCoordinates();
})();
