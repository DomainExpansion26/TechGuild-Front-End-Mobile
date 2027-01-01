import { Platform } from 'react-native';
import { launchCamera, launchImageLibrary, Asset } from 'react-native-image-picker';
import { pick, types, isErrorWithCode, errorCodes } from '@react-native-documents/picker';
import ReactNativeBlobUtil from 'react-native-blob-util';
import Share from 'react-native-share';
import { UploadedFileAsset } from '../../types/models';

export interface FileValidationOptions {
  maxBytes?: number;
  allowedMimePrefixes?: string[];
  allowedMimeTypes?: string[];
}

export function validatePickedFile(
  file: UploadedFileAsset,
  options: FileValidationOptions = {},
): string | null {
  if (options.maxBytes && file.size && file.size > options.maxBytes) {
    const maxMb = (options.maxBytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '');
    return `File exceeds the maximum allowed size of ${maxMb} MB.`;
  }
  if (options.allowedMimeTypes && options.allowedMimeTypes.length > 0) {
    if (!options.allowedMimeTypes.includes(file.type.toLowerCase())) {
      return `Unsupported file type (${file.type}).`;
    }
  }
  if (options.allowedMimePrefixes && options.allowedMimePrefixes.length > 0) {
    const matches = options.allowedMimePrefixes.some((p) =>
      file.type.toLowerCase().startsWith(p.toLowerCase()),
    );
    if (!matches) {
      return `Unsupported file format (${file.type}).`;
    }
  }
  return null;
}

function assetToUpload(asset?: Asset): UploadedFileAsset | null {
  if (!asset?.uri) {
    return null;
  }
  return {
    uri: asset.uri,
    name: asset.fileName || `image-${Date.now()}.jpg`,
    type: asset.type || 'image/jpeg',
    size: asset.fileSize,
  };
}

export async function pickImageFromLibrary(): Promise<UploadedFileAsset | null> {
  const result = await launchImageLibrary({
    mediaType: 'photo',
    quality: 0.8,
    selectionLimit: 1,
  });
  if (result.didCancel) {
    return null;
  }
  if (result.errorMessage) {
    throw new Error(result.errorMessage);
  }
  return assetToUpload(result.assets?.[0]);
}

export async function captureSelfieWithCamera(): Promise<UploadedFileAsset | null> {
  const result = await launchCamera({
    mediaType: 'photo',
    cameraType: 'front',
    quality: 0.8,
    saveToPhotos: false,
  });
  if (result.didCancel) {
    return null;
  }
  if (result.errorMessage) {
    throw new Error(result.errorMessage);
  }
  return assetToUpload(result.assets?.[0]);
}

export async function pickDocumentFile(options?: {
  allowImages?: boolean;
  pdfOnly?: boolean;
}): Promise<UploadedFileAsset | null> {
  try {
    const allowedTypes = options?.pdfOnly
      ? [types.pdf]
      : options?.allowImages
      ? [types.pdf, types.images]
      : [types.pdf, types.doc, types.docx, types.images];
    const [picked] = await pick({
      type: allowedTypes,
      allowMultiSelection: false,
    });
    if (!picked?.uri) {
      return null;
    }
    return {
      uri: picked.uri,
      name: picked.name || `document-${Date.now()}`,
      type: picked.type || 'application/octet-stream',
      size: picked.size ?? undefined,
    };
  } catch (err) {
    if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
      return null;
    }
    throw err;
  }
}

export async function saveAndShareTextFile(params: {
  filename: string;
  content: string;
  mimeType?: string;
  title?: string;
}): Promise<string> {
  const dirs = ReactNativeBlobUtil.fs.dirs;
  const dir = Platform.OS === 'ios' ? dirs.DocumentDir : dirs.CacheDir;
  const filePath = `${dir}/${params.filename}`;
  await ReactNativeBlobUtil.fs.writeFile(filePath, params.content, 'utf8');

  const url = Platform.OS === 'android' ? `file://${filePath}` : filePath;
  await Share.open({
    url,
    type: params.mimeType || 'text/plain',
    title: params.title || params.filename,
    filename: params.filename,
    failOnCancel: false,
  });

  return filePath;
}
