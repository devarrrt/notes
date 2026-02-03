import 'bootstrap/dist/css/bootstrap.min.css';
import { Container } from 'react-bootstrap';
import { useMemo } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { v4 as uuidV4 } from 'uuid';

import { NoteList, NoteLayout } from './components';

import { useLocalStorage } from './hooks/useLocalStorage';

import { CreateNote } from './pages/CreateNote';
import Note from './pages/Note';
import { EditNote } from './pages/EditNote';

import type { NoteData, RawNote, Tag } from './types';

function App() {
  const [notes, setNotes] = useLocalStorage<RawNote[]>('NOTES', []);
  const [tags, setTags] = useLocalStorage<Tag[]>('TAGS', []);

  const notesWithTags = useMemo(() => {
    return notes.map((note) => {
      return {
        ...note,
        tags: tags.filter((tag) => note.tagIds.includes(tag.id)),
      };
    });
  }, [notes, tags]);

  const onCreateNote = ({ tags, ...data }: NoteData) => {
    const newNotes = [
      ...notes,
      { ...data, id: uuidV4(), tagIds: tags.map((tag) => tag.id) },
    ];
    setNotes(newNotes);
  };

  const onUpdateNote = (id: string, { tags, ...data }: NoteData) => {
    const newNotes = notes.map((note) => {
      if (note.id === id) {
        return { ...note, ...data, tagIds: tags.map((tag) => tag.id) };
      } else return note;
    });
    setNotes(newNotes);
  };

  const onAddTag = (tag: Tag) => setTags((prev) => [...prev, tag]);

  const deleteNote = (id: string) => {
    const filteredNotes = notes.filter((note) => note.id !== id);
    setNotes(filteredNotes);
  };

  const updateTag = (id: string, label: string) => {
    const newTags = tags.map((tag) => {
      if (tag.id === id) {
        return { ...tag, label };
      } else return tag;
    });
    setTags(newTags);
  };

  const deleteTag = (id: string) => {
    setTags((prevTags) => {
      return prevTags.filter((tag) => tag.id !== id);
    });
  };
  return (
    <Container className="my-4">
      <Routes>
        <Route
          path="/"
          element={
            <NoteList
              availableTags={tags}
              notes={notesWithTags}
              onDeleteTag={deleteTag}
              onUpdateTag={updateTag}
            />
          }
        />
        <Route
          path="/new"
          element={
            <CreateNote
              onSubmit={onCreateNote}
              onAddTag={onAddTag}
              availableTags={tags}
            />
          }
        />
        <Route path="/:id" element={<NoteLayout notes={notesWithTags} />}>
          <Route index element={<Note onDelete={deleteNote} />} />
          <Route
            path="edit"
            element={
              <EditNote
                onSubmit={onUpdateNote}
                onAddTag={onAddTag}
                availableTags={tags}
              />
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Container>
  );
}

export default App;
