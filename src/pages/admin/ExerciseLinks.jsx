import { useEffect, useMemo, useState } from 'react';
import Alert from '../../components/common/Alert.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import * as exerciseService from '../../services/exerciseService.js';
import { EXERCISE_VIDEO_OPTIONS, getExerciseVideoId } from '../../utils/exerciseVideos.js';
import './AdminPage.css';
import './ExerciseLinks.css';

export default function AdminExerciseLinks() {
  const [exercises, setExercises] = useState([]);
  const [exerciseId, setExerciseId] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editingVideoUrl, setEditingVideoUrl] = useState('');
  const [editingResourceUrl, setEditingResourceUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const selectedExercise = useMemo(
    () => exercises.find((exercise) => exercise.id === exerciseId) || null,
    [exercises, exerciseId]
  );
  const editingExercise = useMemo(
    () => exercises.find((exercise) => exercise.id === editingId) || null,
    [exercises, editingId]
  );
  const availableExercises = useMemo(
    () =>
      exercises.filter(
        (exercise) =>
          !exercise.resource_url &&
          !exercise.video_url &&
          !(exercise.video_url === undefined && getExerciseVideoId(exercise.name))
      ),
    [exercises]
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const result = await exerciseService.listExercises({ includeInactive: true });
      if (cancelled) return;
      setExercises(result.data || []);
      setError(result.error?.message || '');
      setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setVideoUrl('');
    setResourceUrl('');
  }, [selectedExercise]);

  function updateExercise(id, changes) {
    setExercises((current) =>
      current.map((exercise) => (exercise.id === id ? { ...exercise, ...changes } : exercise))
    );
  }

  async function addLinks(event) {
    event.preventDefault();
    if (!selectedExercise) return;
    const mainVideoUrl = videoUrl.trim();
    const nextResourceUrl = resourceUrl.trim();
    if (!mainVideoUrl && !nextResourceUrl) {
      setError('Enter a main video URL or an additional link.');
      return;
    }
    setSaving(true);
    setError('');
    setNotice('');
    const result = await exerciseService.updateExercise(selectedExercise.id, {
      video_url: mainVideoUrl,
      resource_url: nextResourceUrl,
    });
    setSaving(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    updateExercise(selectedExercise.id, { video_url: mainVideoUrl, resource_url: nextResourceUrl });
    setExerciseId('');
    setNotice(`Links added for ${selectedExercise.name}.`);
  }

  function openEditor(exercise) {
    setEditingId(exercise.id);
    const defaultVideoId =
      exercise.video_url === undefined ? getExerciseVideoId(exercise.name) : null;
    setEditingVideoUrl(exercise.video_url || (defaultVideoId ? `https://youtu.be/${defaultVideoId}` : ''));
    setEditingResourceUrl(exercise.resource_url || '');
    setError('');
    setNotice('');
  }

  function closeEditor() {
    setEditingId('');
    setEditingVideoUrl('');
    setEditingResourceUrl('');
  }

  async function saveEditedLinks(event) {
    event.preventDefault();
    if (!editingExercise) return;
    const mainVideoUrl = editingVideoUrl.trim();
    const nextResourceUrl = editingResourceUrl.trim();
    setSaving(true);
    setError('');
    setNotice('');
    const result = await exerciseService.updateExercise(editingExercise.id, {
      video_url: mainVideoUrl,
      resource_url: nextResourceUrl,
    });
    setSaving(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    updateExercise(editingExercise.id, { video_url: mainVideoUrl, resource_url: nextResourceUrl });
    setNotice(`Links updated for ${editingExercise.name}.`);
    closeEditor();
  }

  async function removeLink(field, label) {
    if (!editingExercise) return;
    if (!window.confirm(`Remove the ${label.toLowerCase()} for ${editingExercise.name}?`)) return;
    setSaving(true);
    setError('');
    setNotice('');
    const result = await exerciseService.updateExercise(editingExercise.id, { [field]: '' });
    setSaving(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    updateExercise(editingExercise.id, { [field]: '' });
    if (field === 'video_url') setEditingVideoUrl('');
    else setEditingResourceUrl('');
    setNotice(`${label} removed from ${editingExercise.name}.`);
  }

  const editingHasVideo = editingExercise
    ? Boolean(editingExercise.video_url) ||
      (editingExercise.video_url === undefined && Boolean(getExerciseVideoId(editingExercise.name)))
    : false;

  return (
    <div className="ap-page">
      <header className="ap-head">
        <div>
          <h1 className="ap-title">Exercise links</h1>
          <p className="ap-sub">Add videos and related links to exercises.</p>
        </div>
      </header>

      {error && (
        <Alert type="error" title="Something went wrong">
          {error}
        </Alert>
      )}
      {notice && <Alert type="success">{notice}</Alert>}

      <section className="ap-card">
        <h2 className="ap-card__title">Add new links</h2>
        {loading ? (
          <Spinner label="Loading exercises" />
        ) : !availableExercises.length ? (
          <p className="ap-empty">No exercises without links. Use Edit in the list to change existing links.</p>
        ) : (
          <form className="el-form" onSubmit={addLinks}>
            <label className="el-field">
              Exercise
              <select
                className="ap-input"
                value={exerciseId}
                onChange={(event) => {
                  setExerciseId(event.target.value);
                  setError('');
                  setNotice('');
                }}
                required
              >
                <option value="">Choose an exercise</option>
                {availableExercises.map((exercise) => (
                  <option key={exercise.id} value={exercise.id}>
                    {exercise.name}{exercise.is_active ? '' : ' (Inactive)'}
                  </option>
                ))}
              </select>
            </label>

            {selectedExercise && (
              <>
                <VideoUrlInput
                  id="new-exercise-video"
                  value={videoUrl}
                  onChange={setVideoUrl}
                />
                <label className="el-field" htmlFor="new-exercise-link">
                  Additional link
                  <input
                    id="new-exercise-link"
                    className="ap-input"
                    type="url"
                    maxLength={2048}
                    placeholder="https://example.com/..."
                    value={resourceUrl}
                    onChange={(event) => setResourceUrl(event.target.value)}
                  />
                </label>
                <div className="el-actions">
                  <button className="ap-btn ap-btn--solid" type="submit" disabled={saving}>
                    {saving ? 'Saving…' : 'Add links'}
                  </button>
                </div>
              </>
            )}
          </form>
        )}
      </section>

      <section className="ap-card">
        <h2 className="ap-card__title">Exercise links</h2>
        {loading ? (
          <Spinner label="Loading links" />
        ) : (
          <div className="ap-table-wrap">
            <table className="ap-table">
              <thead>
                <tr>
                  <th>Exercise</th>
                  <th>Video</th>
                  <th>Additional link</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {exercises.map((exercise) => {
                  const defaultVideoId =
                    exercise.video_url === undefined ? getExerciseVideoId(exercise.name) : null;
                  const currentVideoUrl =
                    exercise.video_url || (defaultVideoId ? `https://youtu.be/${defaultVideoId}` : '');
                  return (
                    <tr key={exercise.id}>
                      <td className="el-name">{exercise.name}</td>
                      <td>
                        {currentVideoUrl ? (
                          <a
                            className="ap-link el-url"
                            href={currentVideoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {currentVideoUrl}
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        {exercise.resource_url ? (
                          <a
                            className="ap-link el-url"
                            href={exercise.resource_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {exercise.resource_url}
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <button className="el-edit" type="button" onClick={() => openEditor(exercise)}>
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editingExercise && (
        <div
          className="el-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) closeEditor();
          }}
        >
          <section
            className="el-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="el-modal-title"
          >
            <div className="el-modal__head">
              <div>
                <h2 id="el-modal-title">Edit main and additional links</h2>
                <p>{editingExercise.name}</p>
              </div>
              <button
                className="el-modal__close"
                type="button"
                aria-label="Close"
                disabled={saving}
                onClick={closeEditor}
              >
                ×
              </button>
            </div>
            <form className="el-form" onSubmit={saveEditedLinks}>
              <VideoUrlInput
                id="edit-exercise-video"
                value={editingVideoUrl}
                onChange={setEditingVideoUrl}
              />
              {editingHasVideo && (
                <button
                  className="el-remove"
                  type="button"
                  disabled={saving}
                  onClick={() => removeLink('video_url', 'Video')}
                >
                  Remove video
                </button>
              )}
              <label className="el-field" htmlFor="edit-exercise-link">
                Additional link
                <input
                  id="edit-exercise-link"
                  className="ap-input"
                  type="url"
                  maxLength={2048}
                  placeholder="https://example.com/..."
                  value={editingResourceUrl}
                  onChange={(event) => setEditingResourceUrl(event.target.value)}
                />
              </label>
              {editingExercise.resource_url && (
                <button
                  className="el-remove"
                  type="button"
                  disabled={saving}
                  onClick={() => removeLink('resource_url', 'Additional link')}
                >
                  Remove link
                </button>
              )}
              <div className="el-actions">
                <button className="ap-btn ap-btn--solid" type="submit" disabled={saving}>
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
                <button className="ap-btn" type="button" disabled={saving} onClick={closeEditor}>
                  Cancel
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function VideoUrlInput({ id, value, onChange }) {
  return (
    <label className="el-field" htmlFor={id}>
      Main link (video)
      <input
        id={id}
        className="ap-input"
        type="url"
        maxLength={2048}
        placeholder="https://youtu.be/..."
        list={`${id}-suggestions`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <datalist id={`${id}-suggestions`}>
        {EXERCISE_VIDEO_OPTIONS.map((video) => (
          <option
            key={`${video.name}-${video.id}`}
            value={`https://youtu.be/${video.id}`}
            label={video.name.replace(/\b\w/g, (letter) => letter.toUpperCase())}
          />
        ))}
      </datalist>
      <span className="el-hint">Paste a video URL or choose a suggestion from the existing project list.</span>
    </label>
  );
}
