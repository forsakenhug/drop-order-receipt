# Drop Order Receipt

Open index.html locally in a browser and drop files from a file manager. The numbered list uses the browser's drop event order, without sorting. No network, file content reading, install, or server is required.

Paste the selected filenames in the order shown in the source view. The checker distinguishes an exact match, a cyclic rotation (for file managers that start at the grabbed item), and a real mismatch or different selection. It compares basenames only: same-named files in different directories cannot be distinguished.

Try a view ordered 1.png, 2.png, 3.png, 10.png, 11.png. A drop starting at 3.png may rotate that order. A received list of 1.png, 10.png, 11.png, 2.png, 3.png is not a rotation.

This observes DataTransfer.files, not native platform bytes. A drop target that reorders before presenting the event is outside its scope. The browser fixtures exercise the real page with synthetic drop events, not the operating system drag loop.

With Playwright and Chromium available, run:

    node --test drop.test.mjs
