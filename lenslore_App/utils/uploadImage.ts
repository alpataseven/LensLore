import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "@/constants/Config";


export const uploadToCloudinary = async (imgUrl: string) => {
    if (!imgUrl) return null;

    const data = new FormData();
    data.append("file", {
        uri: imgUrl,
        type: "image/jpeg",
        name: "upload.jpg",
    } as any);

    data.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    data.append("cloud_name", CLOUDINARY_CLOUD_NAME);

    try {
        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
            {
                method: "POST",
                body: data,
            }
        );
        const result = await response.json();
        return result.secure_url;
    } catch (error) {
        console.log(error);
        return null;
    }
}
