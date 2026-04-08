/**
 * Media attachment data structure
 */
export interface AttachmentData {
  type: string;
  id?: string;
  fileData?: ArrayBuffer;
  fileName?: string;
  file?: File;
  size?: number;
  url?: string;
  description?: string;
}

/**
 * Detailed error information for media validation errors
 */
export interface MaxErrorDetails {
  imageSize?: number;
  imageSizeLimit?: number;
  imageMatrix?: number;
  imageMatrixLimit?: number;
  imageWidth?: number;
  imageHeight?: number;
  videoSize?: number;
  videoSizeLimit?: number;
  videoMatrix?: number;
  videoMatrixLimit?: number;
  videoWidth?: number;
  videoHeight?: number;
  width?: number;
  height?: number;
}

/**
 * Media validation error structure
 */
export interface MaxError {
  type: string;
  details: MaxErrorDetails;
}

/**
 * Matrix dimension information
 */
export interface MatrixInfo {
  matrix?: number;
  width?: number;
  height?: number;
}

/**
 * Props for the MediaAttachment component
 */
export interface MediaAttachmentProps {
  attachment: AttachmentData;
  disabled?: boolean;
  lang?: string;
  supportedMimeTypes?: string[];
  descriptionLimit?: number;
  onDescriptionChange?: (description: string) => void;
  onRemove?: () => void;
}
