import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

cloudinary.config({ 
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
    api_key: process.env.CLOUDINARY_API_KEY,      // ✅ fixed
    api_secret: process.env.CLOUDINARY_API_SECRET 
});

const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) return null;

        const normalizedPath = path.resolve(localFilePath);

        const response = await cloudinary.uploader.upload(normalizedPath, {
            resource_type: "auto"
        });

        console.log("✅ File uploaded on Cloudinary:", response.url);

        // Remove file after successful upload
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }

        return response;
    } catch (error) {
        console.error("❌ Cloudinary upload error:", error);
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
        return null;
    }
};

export { uploadOnCloudinary };

/*cloudinary is an npm package (library) for uploading and managing files (mostly images & videos) on Cloudinary
v2 means we are importing version 2 API of Cloudinary’s SDK.
as cloudinary → gives an alias name. Now, inside your code, you’ll call it cloudinary (but actually it’s the v2 object from the library).

fs = File System module (comes with Node.js, no install needed).
Used for reading, writing, deleting, and managing files on your computer/server.

path = another built-in Node.js module (no install needed).
Helps you work with file and folder paths in a safe way across operating systems.

<!!!!!!Normalise----------->
const localFilePath = "./uploads/../images/photo.png";
C:\Users\YourName\project\images\photo.png
⚡ So basically:
path.resolve(localFilePath) = "Make sure this is the correct absolute path to the file, no matter where the script is run."
*/
