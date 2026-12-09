import { Platform } from 'react-native';

const CLOUD_NAME =
  process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dljq7sto';
const UPLOAD_PRESET =
  process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'liga_basquet_preset';

export async function uploadImageToCloudinary(imageUri: string): Promise<string> {
  const formData = new FormData();

  if (Platform.OS === 'web') {
    const fileResponse = await fetch(imageUri);
    const blob = await fileResponse.blob();
    formData.append('file', blob);
  } else {
    const filename = imageUri.split('/').pop() || 'upload.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';
    formData.append('file', {
      uri: imageUri,
      name: filename,
      type,
    } as any);
  }

  formData.append('upload_preset', UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const data = await response.json();
  if (!response.ok || !data.secure_url) {
    throw new Error(
      data?.error?.message || 'No se pudo subir la imagen a Cloudinary.'
    );
  }

  return data.secure_url as string;
}