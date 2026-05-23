import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

export default function AboutModal({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 flex items-center justify-center z-[200]"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0"
          style={{ background: 'rgba(0,0,0,0.6)' }}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2 }}
          className="relative max-w-[480px] w-full mx-4"
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'rgba(255,255,255,0.07)',
            backdropFilter: 'blur(100px)',
            WebkitBackdropFilter: 'blur(100px)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '24px',
            padding: '40px'
          }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-colors"
            style={{ color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
          <h2
            className="font-geist font-semibold text-[24px] mb-4"
            style={{
              background: 'linear-gradient(247deg, #7c3aed 0%, #06b6d4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}
          >
            About Snap-Scale
          </h2>
          <div
            className="font-geist text-[14px] leading-relaxed mb-6 flex flex-col gap-4"
            style={{ 
              color: 'var(--text-primary)', 
              maxHeight: '60vh', 
              overflowY: 'auto', 
              paddingRight: '4px',
              scrollbarWidth: 'thin',
              scrollbarColor: 'rgba(255,255,255,0.3) transparent',
              WebkitScrollbar: {
                width: '6px'
              },
              WebkitScrollbarTrack: {
                background: 'transparent',
                borderRadius: '3px'
              },
              WebkitScrollbarThumb: {
                background: 'rgba(255,255,255,0.3)',
                borderRadius: '3px',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)'
              },
              WebkitScrollbarThumbHover: {
                background: 'rgba(255,255,255,0.5)'
              }
            }}
          >
            <p>
              Snap-Scale is a fully serverless image intelligence platform built on AWS. It accepts any JPEG, PNG, or WEBP image from the browser and runs it through a multi-stage cloud pipeline that handles storage, AI analysis, thumbnail generation, and metadata persistence without any traditional server infrastructure.
            </p>
            <p style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Step 1 - Presigned URL Generation
            </p>
            <p>
              When you select or drop an image, the frontend calls the POST /upload API endpoint backed by the GetPresignedUrl Lambda function. This Lambda uses the AWS SDK v3 to generate a time-limited presigned S3 URL scoped specifically to the file you are uploading. The presigned URL is valid for 60 seconds and carries the correct content type, ensuring that only that exact file can be uploaded to the designated path. The upload key follows the format originals/UUID.ext, where UUID is a cryptographically random identifier generated fresh for each upload.
            </p>
            <p style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Step 2 - Direct S3 Upload
            </p>
            <p>
              The browser then performs an HTTP PUT request directly to the presigned S3 URL, uploading the raw file bytes straight from your device to the S3 bucket without routing the file through any backend server. This approach keeps latency low and cost minimal because no Lambda function is involved in the actual file transfer. The S3 bucket has CORS configured to allow PUT requests from any origin, enabling this browser-to-S3 direct upload pattern.
            </p>
            <p style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Step 3 - Event-Driven Processing Trigger
            </p>
            <p>
              The S3 bucket has an event notification subscription configured to fire whenever a new object is created under the originals/ prefix. This is wired directly to the ProcessImage Lambda function through SST's bucket.subscribe API. The moment the upload lands in S3, the notification delivers an S3 event record to the Lambda, containing the bucket name, the object key, and the file size. No polling or cron job is involved. The pipeline is entirely event-driven and reacts in near real time.
            </p>
            <p style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Step 4 - Image Analysis with Amazon Rekognition
            </p>
            <p>
              The ProcessImage Lambda downloads the uploaded image from S3 into memory as a binary buffer. It then sends those raw bytes to Amazon Rekognition's DetectLabels API. Rekognition applies deep learning computer vision models to identify objects, scenes, concepts, and activities visible in the image. It returns up to 10 labels with confidence scores, and only labels that meet a 70 percent confidence threshold are kept. These become the tag set displayed on each image card in the dashboard.
            </p>
            <p style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Step 5 - Thumbnail Generation with Sharp
            </p>
            <p>
              Simultaneously, the same image buffer is passed to the Sharp library, a high-performance Node.js image processing module built on libvips. Sharp resizes the image to a maximum width of 400 pixels while preserving the original aspect ratio and without enlarging images that are already smaller than that width. It then re-encodes the result as a JPEG at 80 percent quality to produce a compact, web-optimised thumbnail. The thumbnail is uploaded back to the same S3 bucket under the thumbnails/ prefix using the same UUID, keeping originals and thumbnails paired by identifier.
            </p>
            <p style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Step 6 - Metadata Persistence in DynamoDB
            </p>
            <p>
              Once Rekognition analysis and thumbnail upload are both complete, the Lambda writes a structured record to a DynamoDB table. The record stores the unique image ID as the primary hash key, the original filename, the file size formatted as a human-readable megabyte string, the UTC timestamp of processing, the array of AI-detected tags, the S3 key for the thumbnail, the processing status, and the original image dimensions extracted from Sharp's metadata. DynamoDB provides single-digit millisecond read latency and scales automatically with no infrastructure to manage.
            </p>
            <p style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Step 7 - Polling and Live Dashboard Updates
            </p>
            <p>
              After a successful upload the frontend begins polling the GET /images endpoint every 3 seconds for up to 30 seconds. This endpoint invokes the GetImages Lambda, which performs a DynamoDB table scan, sorts results by upload timestamp in descending order, and returns the full image list as JSON. The frontend extracts the images array from the response, constructs the thumbnail S3 URL for each item using the bucket name and AWS region from environment variables, and renders the image cards. Polling stops after 10 cycles or when the component unmounts, whichever comes first.
            </p>
            <p style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Infrastructure and Deployment
            </p>
            <p>
              The entire backend is defined as infrastructure-as-code using SST v4 Ion, which compiles to Pulumi and deploys to AWS CloudFormation. Resources include an S3 bucket with CORS and public read access, a DynamoDB table with a string hash key, three Lambda functions with scoped IAM permissions, an API Gateway V2 HTTP API with CORS, and an S3 event subscription. The frontend is a Vite-powered React application using Tailwind CSS for styling, Framer Motion for animations, and Lucide for icons.
            </p>
          </div>
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="flex justify-center gap-2">
              {[
                { name: 'AWS Lambda', text: 'text-orange-400', glow: 'rgba(255, 153, 0, 0.4)', tint: 'rgba(255, 153, 0, 0.1)' },
                { name: 'S3', text: 'text-red-400', glow: 'rgba(239, 68, 68, 0.4)', tint: 'rgba(239, 68, 68, 0.1)' },
                { name: 'DynamoDB', text: 'text-blue-400', glow: 'rgba(59, 130, 246, 0.4)', tint: 'rgba(59, 130, 246, 0.1)' },
              ].map(({ name, text, glow, tint }) => (
                <span
                  key={name}
                  className={`px-3 py-1 rounded-full text-xs font-medium tracking-wide font-geist backdrop-blur-md border border-white/[0.08] transition-all duration-300 cursor-default ${text}`}
                  style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = tint;
                    e.currentTarget.style.boxShadow = `0 0 16px ${glow}, inset 0 1px 0 ${glow}`;
                    e.currentTarget.style.borderColor = glow;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.03)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                  }}
                >
                  {name}
                </span>
              ))}
            </div>
            <div className="flex justify-center gap-2">
              {[
                { name: 'Rekognition', text: 'text-purple-400', glow: 'rgba(168, 85, 247, 0.4)', tint: 'rgba(168, 85, 247, 0.1)' },
                { name: 'SST', text: 'text-fuchsia-300', glow: 'rgba(217, 70, 239, 0.4)', tint: 'rgba(217, 70, 239, 0.05)' },
                { name: 'React', text: 'text-cyan-400', glow: 'rgba(6, 182, 212, 0.4)', tint: 'rgba(6, 182, 212, 0.1)' },
              ].map(({ name, text, glow, tint }) => (
                <span
                  key={name}
                  className={`px-3 py-1 rounded-full text-xs font-medium tracking-wide font-geist backdrop-blur-md border border-white/[0.08] transition-all duration-300 cursor-default ${text}`}
                  style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = tint;
                    e.currentTarget.style.boxShadow = `0 0 16px ${glow}, inset 0 1px 0 ${glow}`;
                    e.currentTarget.style.borderColor = glow;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.03)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                  }}
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
