import React, { useCallback, useRef, useState } from 'react'
import { uploadImageToCOS } from '@/utils/imageUploader'

export interface UploadedAsset {
  file: File
  url: string
  markdown: string
}

interface ImageUploadDropzoneProps {
  onUpload: (assets: UploadedAsset[]) => void | Promise<void>
  onError?: (error: Error) => void
  multiple?: boolean
  helperText?: string
  className?: string
  variant?: 'regular' | 'compact'
}

const defaultHelperText = '拖拽或点击上传图片'

const ImageUploadDropzone: React.FC<ImageUploadDropzoneProps> = ({
  onUpload,
  onError,
  multiple = true,
  helperText = defaultHelperText,
  className = '',
  variant = 'regular',
}) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const dragCounterRef = useRef(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const resetState = useCallback(() => {
    dragCounterRef.current = 0
    setIsDragging(false)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }, [])

  const processFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter((file) => file.type.startsWith('image/'))
      if (!files.length) {
        onError?.(new Error('请选择图片文件'))
        resetState()
        return
      }

      try {
        setIsUploading(true)
        const uploadedAssets = []
        for (const file of files) {
          const result = await uploadImageToCOS(file)
          uploadedAssets.push({
            file,
            ...result,
          })
        }
        await onUpload(uploadedAssets)
      } catch (error) {
        const err = error instanceof Error ? error : new Error('图片上传失败，请稍后重试')
        onError?.(err)
      } finally {
        setIsUploading(false)
        resetState()
      }
    },
    [onUpload, onError, resetState]
  )

  const handleDragEnter = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    dragCounterRef.current += 1
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    dragCounterRef.current = Math.max(0, dragCounterRef.current - 1)
    if (dragCounterRef.current === 0) {
      setIsDragging(false)
    }
  }, [])

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy'
    }
  }, [])

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      event.stopPropagation()
      const { files } = event.dataTransfer ?? {}
      if (files) {
        void processFiles(files)
      } else {
        resetState()
      }
    },
    [processFiles, resetState]
  )

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const { files } = event.target
      if (files && files.length) {
        void processFiles(files)
      }
    },
    [processFiles]
  )

  const handleClick = useCallback(() => {
    if (isUploading) return
    inputRef.current?.click()
  }, [isUploading])

  return (
    <div
      className={[
        'image-upload-dropzone',
        `image-upload-dropzone--${variant}`,
        isDragging ? 'is-dragging' : '',
        isUploading ? 'is-uploading' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')
      }
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          handleClick()
        }
      }}
      aria-busy={isUploading}
      aria-label={helperText}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        onChange={handleChange}
        className="image-upload-dropzone__input"
        tabIndex={-1}
        aria-hidden="true"
      />
      <span className="image-upload-dropzone__icon">+</span>
      <span className="image-upload-dropzone__text">
        {isUploading ? '上传中…' : helperText}
      </span>
    </div>
  )
}

export default ImageUploadDropzone

