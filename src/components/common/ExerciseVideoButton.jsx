import { useCallback, useEffect, useRef, useState } from 'react';
import { getExerciseVideoId } from '../../utils/exerciseVideos.js';
import './ExerciseVideoButton.css';

export default function ExerciseVideoButton({ exerciseName }) {
  const videoId = getExerciseVideoId(exerciseName);
  const [isOpen, setIsOpen] = useState(false);
  const closeVideo = useCallback(() => setIsOpen(false), []);

  if (!videoId) return null;

  return (
    <>
      <button
        className="ev-button"
        type="button"
        aria-label={`Watch video for ${exerciseName}`}
        onClick={() => setIsOpen(true)}
      >
        Watch video
      </button>
      {isOpen && <ExerciseVideoModal exerciseName={exerciseName} videoId={videoId} onClose={closeVideo} />}
    </>
  );
}

function ExerciseVideoModal({ exerciseName, videoId, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }

    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [onClose]);

  return (
    <div
      className="ev-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="ev-dialog" role="dialog" aria-modal="true" aria-labelledby="ev-video-title">
        <div className="ev-dialog__head">
          <h2 id="ev-video-title">{exerciseName} video</h2>
          <button
            ref={closeButtonRef}
            className="ev-close"
            type="button"
            onClick={onClose}
            aria-label="Close video"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="ev-frame">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title={`${exerciseName} exercise video`}
            allow="autoplay; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </section>
    </div>
  );
}
