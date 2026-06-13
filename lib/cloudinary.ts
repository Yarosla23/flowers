import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadImage(
  file: Buffer | string,
  options: { folder?: string; publicId?: string } = {},
): Promise<{ url: string; publicId: string }> {
  const result = await new Promise<{ secure_url: string; public_id: string }>(
    (resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: options.folder ?? "flowersaas",
          public_id: options.publicId,
          resource_type: "auto",
        },
        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error("Upload failed"));
          } else {
            resolve(result);
          }
        },
      );

      if (typeof file === "string") {
        cloudinary.uploader.upload(file, {
          folder: options.folder ?? "flowersaas",
          public_id: options.publicId,
          resource_type: "auto",
        }).then(resolve).catch(reject);
      } else {
        uploadStream.end(file);
      }
    },
  );

  return { url: result.secure_url, publicId: result.public_id };
}

export async function deleteImage(publicId: string) {
  await cloudinary.uploader.destroy(publicId);
}
